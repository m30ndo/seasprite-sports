import "server-only";
import { createHash } from "node:crypto";
import { supabaseAdmin } from "./supabase";
import type { TradeAccount } from "./auth";

const hits = new Map<string, { n: number; reset: number }>();
const LIMIT = 120; // requests per minute per key

export type ApiContext = { account: TradeAccount; keyId: string };

/** Resolve "Authorization: Bearer ss_live_…" (or ?api_key=) to an approved trade account. */
export async function authenticate(req: Request): Promise<ApiContext | Response> {
  const header = req.headers.get("authorization") ?? "";
  const key = header.startsWith("Bearer ") ? header.slice(7).trim() : new URL(req.url).searchParams.get("api_key") ?? "";
  if (!key.startsWith("ss_live_")) return error(401, "missing_key", "Send your API key as: Authorization: Bearer ss_live_…");
  const hash = createHash("sha256").update(key).digest("hex");
  const sb = supabaseAdmin();
  const { data } = await sb.from("api_keys").select("id, revoked_at, account:trade_accounts(*)").eq("key_hash", hash).maybeSingle();
  const account = data?.account as unknown as TradeAccount | undefined;
  if (!data || data.revoked_at || !account) return error(401, "invalid_key", "This API key isn't valid or has been revoked.");
  if (account.status !== "approved") return error(403, "account_inactive", "This trade account isn't active.");

  const now = Date.now();
  const h = hits.get(data.id);
  if (!h || h.reset < now) hits.set(data.id, { n: 1, reset: now + 60_000 });
  else if (++h.n > LIMIT) return error(429, "rate_limited", `Limit is ${LIMIT} requests a minute. Use updated_since or webhooks to stay in sync.`);

  void sb.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id).then(() => {});
  return { account, keyId: data.id };
}

export function logRequest(keyId: string, path: string, status: number) {
  void supabaseAdmin().from("api_requests").insert({ api_key_id: keyId, path, status }).then(() => {});
}

export function error(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status, headers: CORS });
}

export const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type", "cache-control": "no-store" };
