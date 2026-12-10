import { requireTrade } from "@/lib/auth";
import { tradeCatalog } from "@/lib/trade";
import { toCsv } from "@/lib/csv";

export async function GET() {
  const { account } = await requireTrade();
  if (account.status !== "approved") return new Response("Not approved", { status: 403 });
  const rows = await tradeCatalog(account);
  const csv = toCsv(["sku", "brand", "product", "option", "status", "on_hand", "due_quantity", "due", "price_ex_vat", "rrp_inc_vat", "min_qty"],
    rows.map((r) => [r.sku, r.brand, r.product, r.variant === "Default" ? "" : r.variant, r.status, r.on_hand ?? "", r.due_qty, r.due ?? "",
      r.price_pence === null ? "" : (r.price_pence / 100).toFixed(2), r.rrp_pence === null ? "" : (r.rrp_pence / 100).toFixed(2), r.min_qty]));
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="seasprite-stock-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
