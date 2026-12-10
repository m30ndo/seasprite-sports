import { authenticate, CORS, error, logRequest } from "@/lib/api-auth";
import { tradeCatalog } from "@/lib/trade";
import { apiItem } from "@/lib/webhooks";
import { toCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/stock
 *   ?brand=ezzy            only one brand (slug)
 *   ?updated_since=ISO8601 only lines changed since then (for incremental sync)
 *   ?in_stock=true         only lines available now
 *   ?format=csv            CSV instead of JSON
 */
export async function GET(req: Request) {
  const auth = await authenticate(req);
  if (auth instanceof Response) return auth;
  const url = new URL(req.url);
  const since = url.searchParams.get("updated_since") ?? undefined;
  if (since && Number.isNaN(Date.parse(since))) return error(400, "bad_updated_since", "updated_since must be an ISO 8601 date-time.");
  let rows = await tradeCatalog(auth.account, { updatedSince: since, brand: url.searchParams.get("brand") ?? undefined });
  if (url.searchParams.get("in_stock") === "true") rows = rows.filter((r) => r.status === "in_stock" || r.status === "low_stock");
  const items = rows.map(apiItem);
  logRequest(auth.keyId, url.pathname, 200);

  if (url.searchParams.get("format") === "csv") {
    const csv = toCsv(["sku", "brand", "product", "variant", "status", "available", "on_hand", "due_quantity", "due", "price_ex_vat", "rrp_inc_vat", "min_order_quantity", "updated_at"],
      items.map((i) => [i.sku, i.brand, i.product, i.variant, i.status, i.available ? "yes" : "no", i.on_hand, i.due_quantity, i.due, i.price?.amount.toFixed(2), i.rrp?.amount.toFixed(2), i.min_order_quantity, i.updated_at]));
    return new Response(csv, { headers: { ...CORS, "content-type": "text/csv; charset=utf-8" } });
  }
  return Response.json({ account: auth.account.company_name, generated_at: new Date().toISOString(), count: items.length, items }, { headers: CORS });
}

export function OPTIONS() { return new Response(null, { headers: CORS }); }
