import { authenticate, CORS, error, logRequest } from "@/lib/api-auth";
import { tradeCatalog } from "@/lib/trade";
import { apiItem } from "@/lib/webhooks";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ sku: string }> }) {
  const auth = await authenticate(req);
  if (auth instanceof Response) return auth;
  const sku = decodeURIComponent((await params).sku);
  const [row] = await tradeCatalog(auth.account, { sku });
  const path = new URL(req.url).pathname;
  if (!row) { logRequest(auth.keyId, path, 404); return error(404, "not_found", `No product with SKU ${sku} in your catalogue.`); }
  logRequest(auth.keyId, path, 200);
  return Response.json(apiItem(row), { headers: CORS });
}

export function OPTIONS() { return new Response(null, { headers: CORS }); }
