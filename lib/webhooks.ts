import "server-only";
import { createHmac } from "node:crypto";
import { supabaseAdmin } from "./supabase";
import type { TradeAccount } from "./auth";
import { tradeCatalog } from "./trade";

/**
 * Tell trade clients' webhooks that stock changed on variants they can see.
 * Body: { event: "stock.updated", sent_at, items: [...same shape as GET /api/v1/stock] }
 * Header X-Seasprite-Signature: sha256=<hmac of body with the webhook secret>
 */
export async function notifyStockChange(variantIds: string[]) {
  if (!variantIds.length) return;
  const sb = supabaseAdmin();
  const { data: hooks } = await sb.from("webhooks").select("id, url, secret, account:trade_accounts(*)").eq("active", true);
  if (!hooks?.length) return;
  const { data: changed } = await sb.from("variants").select("sku").in("id", variantIds);
  const skus = new Set((changed ?? []).map((v) => v.sku));
  await Promise.allSettled(hooks.map(async (h) => {
    const account = h.account as unknown as TradeAccount;
    if (!account || account.status !== "approved") return;
    const items = (await tradeCatalog(account)).filter((r) => skus.has(r.sku)).map(apiItem);
    if (!items.length) return;
    const body = JSON.stringify({ event: "stock.updated", sent_at: new Date().toISOString(), items });
    const sig = createHmac("sha256", h.secret).update(body).digest("hex");
    let status = 0;
    try {
      const res = await fetch(h.url, { method: "POST", headers: { "content-type": "application/json", "x-seasprite-signature": `sha256=${sig}` }, body, signal: AbortSignal.timeout(5000) });
      status = res.status;
    } catch { status = 0; }
    await sb.from("webhooks").update({ last_status: status, last_sent_at: new Date().toISOString() }).eq("id", h.id);
  }));
}

/** Public API shape for one stock line. */
export function apiItem(r: Awaited<ReturnType<typeof tradeCatalog>>[number]) {
  return {
    sku: r.sku,
    product: r.product,
    variant: r.variant === "Default" ? null : r.variant,
    options: r.options,
    brand: r.brand,
    category: r.category,
    status: r.status,
    available: r.status === "in_stock" || r.status === "low_stock",
    on_hand: r.on_hand,
    due_quantity: r.due_qty,
    due: r.due,
    price: r.price_pence === null ? null : { amount: r.price_pence / 100, currency: "GBP", includes_vat: false },
    rrp: r.rrp_pence === null ? null : { amount: r.rrp_pence / 100, currency: "GBP", includes_vat: true },
    min_order_quantity: r.min_qty,
    updated_at: r.updated_at,
  };
}
