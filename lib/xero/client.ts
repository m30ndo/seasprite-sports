import "server-only";
import { supabaseAdmin } from "../supabase";
import { XERO } from "./config";

export class XeroError extends Error {
  constructor(message: string, public status: number, public retryAfter?: number, public detail?: unknown) { super(message); }
}
export class NotConnected extends Error { constructor() { super("Xero isn't connected"); } }

type Conn = { tenant_id: string; tenant_name: string | null; access_token: string; refresh_token: string; expires_at: string };

const basic = () => "Basic " + Buffer.from(`${XERO.clientId}:${XERO.clientSecret}`).toString("base64");

/** Swap an authorisation code (or a refresh token) for tokens at Xero's identity server. */
export async function tokenRequest(params: Record<string, string>) {
  const res = await fetch(`${XERO.identityUrl}/connect/token`, {
    method: "POST",
    headers: { authorization: basic(), "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new XeroError(`Xero sign-in failed: ${json.error ?? res.status}`, res.status, undefined, json);
  return json as { access_token: string; refresh_token: string; expires_in: number; scope?: string };
}

export async function getConnection(): Promise<Conn | null> {
  const { data } = await supabaseAdmin().from("xero_connection").select("tenant_id, tenant_name, access_token, refresh_token, expires_at").eq("id", 1).maybeSingle();
  return data;
}

let refreshing: Promise<Conn> | null = null;

/** A connection with an access token that's good for at least another minute. Refresh tokens rotate, so save the new one. */
async function freshConnection(force = false): Promise<Conn> {
  const conn = await getConnection();
  if (!conn) throw new NotConnected();
  if (!force && new Date(conn.expires_at).getTime() - Date.now() > 60_000) return conn;
  refreshing ??= (async () => {
    try {
      const t = await tokenRequest({ grant_type: "refresh_token", refresh_token: conn.refresh_token });
      const next = { ...conn, access_token: t.access_token, refresh_token: t.refresh_token, expires_at: new Date(Date.now() + t.expires_in * 1000).toISOString() };
      await supabaseAdmin().from("xero_connection").update({ access_token: next.access_token, refresh_token: next.refresh_token, expires_at: next.expires_at, last_error: null }).eq("id", 1);
      return next;
    } catch (e) {
      await supabaseAdmin().from("xero_connection").update({ last_error: `Couldn't refresh the Xero connection: ${(e as Error).message}. Reconnect Xero.` }).eq("id", 1);
      throw e;
    } finally { refreshing = null; }
  })();
  return refreshing;
}

/** Call Xero's Accounting API (or another api.xero.com path). Retries once on an expired token. */
export async function xero<T = Record<string, unknown>>(path: string, init: { method?: string; body?: unknown; idempotencyKey?: string; query?: Record<string, string> } = {}): Promise<T> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const conn = await freshConnection(attempt > 0);
    const url = new URL(path.startsWith("/connections") ? `${XERO.apiUrl}${path}` : `${XERO.apiUrl}/api.xro/2.0${path}`);
    for (const [k, v] of Object.entries(init.query ?? {})) url.searchParams.set(k, v);
    const res = await fetch(url, {
      method: init.method ?? "GET",
      headers: {
        authorization: `Bearer ${conn.access_token}`, "xero-tenant-id": conn.tenant_id, accept: "application/json",
        ...(init.body ? { "content-type": "application/json" } : {}),
        ...(init.idempotencyKey ? { "idempotency-key": init.idempotencyKey.slice(0, 128) } : {}),
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });
    if (res.status === 401 && attempt === 0) continue;
    if (res.status === 204) return {} as T;
    const json = await res.json().catch(() => ({}));
    if (res.status === 429) throw new XeroError("Xero's rate limit was reached", 429, Number(res.headers.get("retry-after") ?? 60));
    if (!res.ok) throw new XeroError(validationMessage(json) ?? `Xero error ${res.status}`, res.status, undefined, json);
    return json as T;
  }
  throw new XeroError("Xero rejected the connection. Reconnect Xero.", 401);
}

/** Pull the human-readable reasons out of a Xero validation error. */
function validationMessage(json: Record<string, unknown>): string | null {
  const msgs = new Set<string>();
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      if (Array.isArray(o.ValidationErrors)) for (const e of o.ValidationErrors) if (e && typeof e === "object" && "Message" in e) msgs.add(String((e as { Message: unknown }).Message));
      Object.values(o).forEach(walk);
    }
  };
  walk(json);
  return msgs.size ? [...msgs].join(" ") : typeof json.Message === "string" ? json.Message : typeof json.Detail === "string" ? json.Detail : null;
}
