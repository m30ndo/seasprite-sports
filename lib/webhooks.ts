import "server-only";
import { createHmac } from "node:crypto";
import { supabaseAdmin } from "./supabase";
import type { TradeAccount } from "./auth";
import { tradeCatalog } from "./trade";

type Hook = { id: string; url: string; secret: string; account: TradeAccount | null };

/** Wait before each resend, by attempt number. After the last one we give up (about 8 hours in all). */
const RETRY_DELAYS_MIN = [1, 5, 15, 30, 60, 120, 240];
const MAX_ATTEMPTS = RETRY_DELAYS_MIN.length + 1;

const HOOK_FIELDS = "id, url, secret, account:trade_accounts(*)";

/** POST one signed event to a client's URL. Returns the HTTP status (0 = no answer within 5 seconds). */
async function deliver(hook: Hook, payload: Record<string, unknown>) {
  const body = JSON.stringify({ ...payload, sent_at: new Date().toISOString() });
  const sig = createHmac("sha256", hook.secret).update(body).digest("hex");
  let status = 0;
  let err: string | null = null;
  try {
    const res = await fetch(hook.url, { method: "POST", headers: { "content-type": "application/json", "x-seasprite-signature": `sha256=${sig}` }, body, signal: AbortSignal.timeout(5000) });
    status = res.status;
    if (!ok(status)) err = `HTTP ${status}`;
  } catch (e) {
    err = e instanceof Error && e.name === "TimeoutError" ? "No answer within 5 seconds" : "Couldn't connect";
  }
  const now = new Date().toISOString();
  const sb = supabaseAdmin();
  await sb.from("webhooks").update({ last_status: status, last_sent_at: now }).eq("id", hook.id);
  // Remember when a run of failures started, so staff can see a client that's been down a while.
  if (ok(status)) await sb.from("webhooks").update({ failing_since: null }).eq("id", hook.id).not("failing_since", "is", null);
  else await sb.from("webhooks").update({ failing_since: now }).eq("id", hook.id).is("failing_since", null);
  return { status, err };
}

const ok = (status: number) => status >= 200 && status < 300;

/** Current stock lines for these SKUs, as this client sees them. */
async function itemsFor(account: TradeAccount, skus: Set<string>) {
  return (await tradeCatalog(account)).filter((r) => skus.has(r.sku)).map(apiItem);
}

/**
 * Tell trade clients' webhooks that stock changed on variants they can see.
 * Body: { event: "stock.updated", sent_at, items: [...same shape as GET /api/v1/stock] }
 * Header X-Seasprite-Signature: sha256=<hmac of body with the webhook secret>
 * If a client's server doesn't answer with a 2xx, the change is queued and resent
 * with fresh figures by /api/cron/webhooks (see retryWebhooks).
 */
export async function notifyStockChange(variantIds: string[]) {
  if (!variantIds.length) return;
  const sb = supabaseAdmin();
  const { data: hooks } = await sb.from("webhooks").select(HOOK_FIELDS).eq("active", true);
  if (!hooks?.length) return;
  const { data: changed } = await sb.from("variants").select("sku").in("id", variantIds);
  const skus = new Set((changed ?? []).map((v) => v.sku));
  await Promise.allSettled((hooks as unknown as Hook[]).map(async (h) => {
    if (!h.account || h.account.status !== "approved") return;
    const items = await itemsFor(h.account, skus);
    if (!items.length) return;
    const { status, err } = await deliver(h, { event: "stock.updated", items });
    if (!ok(status)) await sb.rpc("queue_webhook_retry", { p_webhook: h.id, p_skus: items.map((i) => i.sku), p_status: status, p_error: err });
  }));
}

/** Resend queued stock updates that are due. Run every minute by Vercel Cron. */
export async function retryWebhooks() {
  const sb = supabaseAdmin();
  const now = new Date();
  // Claim due rows by pushing their next try forward, so an overlapping run skips them.
  const { data: due } = await sb.from("webhook_deliveries")
    .update({ next_attempt_at: new Date(now.getTime() + 3 * 60_000).toISOString() })
    .eq("status", "pending").lte("next_attempt_at", now.toISOString())
    .select(`id, skus, attempts, webhook:webhooks(${HOOK_FIELDS}, active)`);
  const result = { due: due?.length ?? 0, delivered: 0, retrying: 0, gave_up: 0 };
  await Promise.allSettled((due ?? []).map(async (d) => {
    const hook = d.webhook as unknown as (Hook & { active: boolean }) | null;
    const finish = (status: "delivered" | "failed", extra: Record<string, unknown> = {}) =>
      sb.from("webhook_deliveries").update({ status, finished_at: new Date().toISOString(), ...extra }).eq("id", d.id);
    if (!hook?.active || !hook.account || hook.account.status !== "approved") { await finish("failed", { last_error: "Webhook removed or account inactive" }); result.gave_up++; return; }
    const items = await itemsFor(hook.account, new Set(d.skus));
    if (!items.length) { await finish("delivered"); result.delivered++; return; }
    const { status, err } = await deliver(hook, { event: "stock.updated", items });
    const attempts = d.attempts + 1;
    if (ok(status)) { await finish("delivered", { attempts, last_status: status, last_error: null }); result.delivered++; return; }
    if (attempts >= MAX_ATTEMPTS) { await finish("failed", { attempts, last_status: status, last_error: err }); result.gave_up++; return; }
    const wait = RETRY_DELAYS_MIN[attempts - 1];
    await sb.from("webhook_deliveries").update({ attempts, last_status: status, last_error: err, next_attempt_at: new Date(Date.now() + wait * 60_000).toISOString() }).eq("id", d.id);
    result.retrying++;
  }));
  return result;
}

/**
 * "Send test" from the trade API page: a real, signed stock.updated with one current
 * line from the client's catalogue and "test": true, so they can check their handler.
 */
export async function sendTestWebhook(accountId: string) {
  const sb = supabaseAdmin();
  const { data } = await sb.from("webhooks").select(HOOK_FIELDS).eq("account_id", accountId).maybeSingle();
  const hook = data as unknown as Hook | null;
  if (!hook?.account) return null;
  const [first] = await tradeCatalog(hook.account);
  return deliver(hook, { event: "stock.updated", test: true, items: first ? [apiItem(first)] : [] });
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
