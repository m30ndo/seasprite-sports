import "server-only";
import { supabaseAdmin } from "./supabase";
import type { TradeAccount } from "./auth";
import type { Variant } from "./catalog";
import { stockStatus } from "./stock";

/** The price this account pays per unit, ex VAT, in pence. Null = price on application. */
export function tradePrice(v: Pick<Variant, "trade_pence" | "dealer_pence">, account: Pick<TradeAccount, "price_tier" | "extra_discount_pct">) {
  const base = account.price_tier === "dealer" && v.dealer_pence !== null ? v.dealer_pence : v.trade_pence;
  if (base === null) return null;
  return Math.round(base * (1 - Number(account.extra_discount_pct || 0) / 100));
}

export type TradeRow = {
  product_id: string; product: string; product_slug: string; brand: string; brand_slug: string; category: string | null;
  sku: string; variant_id: string; variant: string; options: Record<string, string>;
  price_pence: number | null; rrp_pence: number | null; status: ReturnType<typeof stockStatus>;
  on_hand: number | null; due_qty: number; due: string | null; min_qty: number; notes: string | null; updated_at: string;
};

/** Every variant the account may see, priced for them. */
export async function tradeCatalog(account: TradeAccount, opts: { updatedSince?: string; sku?: string; brand?: string } = {}) {
  const sb = supabaseAdmin();
  const { data: ids, error } = await sb.rpc("account_product_ids", { p_account: account.id });
  if (error) throw error;
  const productIds = (ids ?? []).map((r: { product_id: string }) => r.product_id);
  if (!productIds.length) return [] as TradeRow[];
  const rows: TradeRow[] = [];
  // Chunk to keep URLs short.
  for (let i = 0; i < productIds.length; i += 150) {
    let q = sb.from("variants")
      .select("id, sku, title, options, rrp_pence, trade_pence, dealer_pence, track_stock, availability, stock_on_hand, stock_due, due_note, due_date, updated_at, sort, product:products!inner(id, slug, name, sort, trade_min_qty, trade_notes, brand:brands!inner(slug, name, sort), category:categories(name))")
      .eq("active", true).in("product_id", productIds.slice(i, i + 150));
    if (opts.updatedSince) q = q.gte("updated_at", opts.updatedSince);
    if (opts.sku) q = q.eq("sku", opts.sku);
    if (opts.brand) q = q.eq("product.brand.slug", opts.brand);
    const { data, error: e2 } = await q;
    if (e2) throw e2;
    for (const v of data ?? []) {
      const p = v.product as unknown as { id: string; slug: string; name: string; sort: number; trade_min_qty: number; trade_notes: string | null; brand: { slug: string; name: string; sort: number }; category: { name: string } | null };
      const status = stockStatus(v as never);
      rows.push({
        product_id: p.id, product: p.name, product_slug: p.slug, brand: p.brand.name, brand_slug: p.brand.slug, category: p.category?.name ?? null,
        sku: v.sku, variant_id: v.id, variant: v.title, options: v.options as Record<string, string>,
        price_pence: tradePrice(v, account), rrp_pence: v.rrp_pence, status,
        on_hand: v.track_stock ? v.stock_on_hand : null, due_qty: v.stock_due,
        due: v.due_date ?? v.due_note, min_qty: p.trade_min_qty, notes: p.trade_notes, updated_at: v.updated_at,
        // sort keys
        ...({ _b: p.brand.sort, _p: p.sort, _v: v.sort } as object),
      } as TradeRow);
    }
  }
  type S = TradeRow & { _b: number; _p: number; _v: number };
  return (rows as S[]).sort((a, b) => a._b - b._b || a._p - b._p || a._v - b._v).map(({ _b, _p, _v, ...r }) => (void _b, void _p, void _v, r));
}

/** Trade prices (ex VAT) for one product's variants, if this signed-in user has an approved account that can see it. */
export async function tradePricesForProduct(productId: string, variantIds: string[]) {
  const { currentUser, tradeAccountFor } = await import("./auth");
  const user = await currentUser();
  if (!user) return null;
  const account = await tradeAccountFor(user.id);
  if (!account || account.status !== "approved") return null;
  const sb = supabaseAdmin();
  const { data: ids } = await sb.rpc("account_product_ids", { p_account: account.id });
  if (!(ids ?? []).some((r: { product_id: string }) => r.product_id === productId)) return null;
  const { data } = await sb.from("variants").select("id, trade_pence, dealer_pence").in("id", variantIds);
  return Object.fromEntries((data ?? []).map((v) => [v.id, tradePrice(v, account)])) as Record<string, number | null>;
}
