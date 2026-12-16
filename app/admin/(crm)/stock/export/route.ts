import { requireSection } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { toCsv } from "@/lib/csv";

export async function GET(req: Request) {
  await requireSection("stock");
  const brand = new URL(req.url).searchParams.get("brand");
  let q = supabaseAdmin().from("variants").select("sku, title, track_stock, availability, stock_on_hand, stock_due, due_note, trade_pence, dealer_pence, rrp_pence, sort, product:products!inner(name, sort, brand:brands!inner(slug, name))").eq("active", true);
  if (brand) q = q.eq("product.brand.slug", brand);
  const { data } = await q;
  type R = NonNullable<typeof data>[number] & { product: { name: string; sort: number; brand: { name: string } } };
  const rows = ((data ?? []) as R[]).sort((a, b) => a.product.sort - b.product.sort || a.sort - b.sort);
  const p = (n: number | null) => (n === null ? "" : (n / 100).toFixed(2));
  const csv = toCsv(["sku", "brand", "product", "option", "tracked", "availability", "on_hand", "due_quantity", "due_note", "dealer_price", "trade_price", "rrp"],
    rows.map((r) => [r.sku, r.product.brand.name, r.product.name, r.title === "Default" ? "" : r.title, r.track_stock ? "yes" : "no", r.availability, r.stock_on_hand, r.stock_due, r.due_note, p(r.dealer_pence), p(r.trade_pence), p(r.rrp_pence)]));
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="seasprite-stock-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
