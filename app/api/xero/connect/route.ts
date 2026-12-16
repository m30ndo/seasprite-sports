import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { requireEdit } from "@/lib/auth";
import { SITE } from "@/lib/format";
import { XERO, redirectUri, xeroConfigured } from "@/lib/xero/config";

/** Staff click "Connect Xero": send them to Xero to sign in and pick the organisation. */
export async function GET() {
  await requireEdit("xero");
  if (!xeroConfigured()) return NextResponse.redirect(`${SITE.url}/admin/xero?error=not-configured`);
  const state = randomBytes(24).toString("base64url");
  const url = new URL(XERO.authorizeUrl);
  url.search = new URLSearchParams({ response_type: "code", client_id: XERO.clientId, redirect_uri: redirectUri(SITE.url), scope: XERO.scopes, state }).toString();
  const res = NextResponse.redirect(url);
  res.cookies.set("xero_state", state, { httpOnly: true, sameSite: "lax", secure: SITE.url.startsWith("https"), path: "/api/xero", maxAge: 600 });
  return res;
}
