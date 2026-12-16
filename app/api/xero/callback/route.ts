import { NextResponse, type NextRequest } from "next/server";
import { requireEdit } from "@/lib/auth";
import { SITE } from "@/lib/format";
import { supabaseAdmin } from "@/lib/supabase";
import { XERO, redirectUri } from "@/lib/xero/config";
import { tokenRequest } from "@/lib/xero/client";

/** Xero sends staff back here with a one-time code: swap it for tokens and remember which organisation to use. */
export async function GET(req: NextRequest) {
  const { user } = await requireEdit("xero");
  const back = (q: string) => { const r = NextResponse.redirect(`${SITE.url}/admin/xero?${q}`); r.cookies.delete({ name: "xero_state", path: "/api/xero" }); return r; };
  const p = req.nextUrl.searchParams;
  if (p.get("error")) return back(`error=${encodeURIComponent(p.get("error")!)}`);
  const state = req.cookies.get("xero_state")?.value;
  if (!state || state !== p.get("state") || !p.get("code")) return back("error=state");
  try {
    const t = await tokenRequest({ grant_type: "authorization_code", code: p.get("code")!, redirect_uri: redirectUri(SITE.url) });
    const conns = await fetch(`${XERO.apiUrl}/connections`, { headers: { authorization: `Bearer ${t.access_token}` }, cache: "no-store" }).then((r) => r.json()) as { tenantId: string; tenantName: string; tenantType: string }[];
    const org = conns.find((c) => c.tenantType === "ORGANISATION") ?? conns[0];
    if (!org) return back("error=no-organisation");
    await supabaseAdmin().from("xero_connection").upsert({
      id: 1, tenant_id: org.tenantId, tenant_name: org.tenantName, access_token: t.access_token, refresh_token: t.refresh_token,
      expires_at: new Date(Date.now() + t.expires_in * 1000).toISOString(), scopes: t.scope ?? XERO.scopes, connected_by: user.id, connected_at: new Date().toISOString(), last_error: null,
    });
    return back(`connected=1${conns.length > 1 ? "&many=1" : ""}`);
  } catch (e) {
    return back(`error=${encodeURIComponent((e as Error).message.slice(0, 200))}`);
  }
}
