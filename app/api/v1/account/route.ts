import { authenticate, CORS } from "@/lib/api-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await authenticate(req);
  if (auth instanceof Response) return auth;
  const a = auth.account;
  const { data: cats } = await supabaseAdmin().from("account_catalogs").select("catalog:catalogs(name)").eq("account_id", a.id);
  return Response.json({
    company: a.company_name, price_tier: a.price_tier, extra_discount_percent: Number(a.extra_discount_pct),
    catalogs: a.all_catalogs ? ["All trade products"] : (cats ?? []).map((c) => (c.catalog as unknown as { name: string }).name),
  }, { headers: CORS });
}
