import Link from "next/link";
import { currentUser, tradeAccountFor } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { date, dateTime, SITE } from "@/lib/format";
import { createApiKey, revokeApiKey, saveWebhook, testWebhook } from "../actions";
import { getT } from "@/lib/i18n/server";
import { rich } from "@/lib/i18n/rich";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const t = await getT(); return { title: t("api.title") }; }

const sample = `{
  "account": "Example Watersports",
  "generated_at": "2026-12-10T21:30:00.000Z",
  "count": 1,
  "items": [{
    "sku": "EZ-WAVE-4.7-GREEN",
    "product": "Ezzy Wave",
    "variant": "4.7 / Green",
    "options": { "Size": "4.7", "Colour": "Green" },
    "brand": "Ezzy",
    "category": "Sails",
    "status": "in_stock",
    "available": true,
    "on_hand": 3,
    "due_quantity": 0,
    "due": null,
    "price": { "amount": 493.13, "currency": "GBP", "includes_vat": false },
    "rrp": { "amount": 789, "currency": "GBP", "includes_vat": true },
    "min_order_quantity": 1,
    "updated_at": "2026-12-10T21:12:04.512Z"
  }]
}`;

export default async function ApiPage({ searchParams }: { searchParams: Promise<{ new?: string; error?: string; test?: string }> }) {
  const { new: newKey, error, test } = await searchParams;
  const user = await currentUser();
  const t = await getT();
  const account = user ? await tradeAccountFor(user.id) : null;
  const approved = account?.status === "approved";
  const sb = supabaseAdmin();
  const [{ data: keys }, { data: hook }] = approved
    ? await Promise.all([
        sb.from("api_keys").select("id, name, prefix, last_used_at, revoked_at, created_at").eq("account_id", account!.id).order("created_at", { ascending: false }),
        sb.from("webhooks").select("url, secret, last_status, last_sent_at, failing_since, retry:webhook_deliveries(skus, next_attempt_at, status)").eq("account_id", account!.id).maybeSingle(),
      ])
    : [{ data: null }, { data: null }];
  const retry = (hook?.retry as { skus: string[]; next_attempt_at: string; status: string }[] | undefined)?.find((r) => r.status === "pending");
  const testOk = test && /^2\d\d$/.test(test);
  const base = `${SITE.url}/api/v1`;

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-[1fr_340px]">
      <article className="min-w-0 space-y-6 [&_code]:rounded [&_code]:bg-foam [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-[#03203e] [&_pre]:p-4 [&_pre]:text-[13px] [&_pre]:text-[#e8f1ff] [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit">
        <div><p className="eyebrow text-ocean">{t("api.eyebrow")}</p><h1 className="display mt-2 text-4xl md:text-6xl">{t("api.heading")}</h1></div>
        <p>{t("api.intro")}</p>

        <h2>{t("api.auth")}</h2>
        <p>{rich(t("api.authText"), { header: <code>Authorization</code> })}</p>
        <pre>{`curl ${base}/stock \\\n  -H "Authorization: Bearer ss_live_…"`}</pre>

        <h2>{t("api.endpoints")}</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li><code>GET /api/v1/stock</code>: {rich(t("api.epStock"), { filters: <><code>brand=ezzy</code>, <code>in_stock=true</code>, <code>updated_since=2026-12-10T09:00:00Z</code></>, csv: <code>format=csv</code> })}</li>
          <li><code>GET /api/v1/stock/&#123;sku&#125;</code>: {t("api.epSku")}</li>
          <li><code>GET /api/v1/account</code>: {t("api.epAccount")}</li>
        </ul>
        <pre>{sample}</pre>

        <h2>{t("api.statusTitle")}</h2>
        <p>{rich(t("api.statusText"), Object.fromEntries(["in_stock", "low_stock", "due_in", "due_quantity", "due", "special_order", "on_request", "out_of_stock", "on_hand"].map((k) => [k, <code key={k}>{k}</code>])))}</p>

        <h2>{t("api.syncTitle")}</h2>
        <p>{rich(t("api.syncText"), { poll: <code>/stock?updated_since=</code>, body: <code>{`{"event":"stock.updated","sent_at":"…","items":[…]}`}</code>, sig: <code>X-Seasprite-Signature: sha256=HMAC(body, webhook_secret)</code> })}</p>
      </article>

      <aside className="space-y-6">
        {!user && <div className="card p-6"><p className="font-semibold">{t("api.haveAccount")}</p><p className="mt-1 text-sm text-navy/70">{t("api.signInKeys")}</p><Link href="/signin?next=/trade/api" className="btn btn-primary btn-sm mt-4">{t("common.signIn")}</Link></div>}
        {user && !approved && <div className="card p-6 text-sm">{t("api.notApproved")} <Link href="/trade/apply" className="font-semibold text-ocean">{t("api.applyHere")}</Link>.</div>}
        {approved && (
          <>
            <div className="card space-y-4 p-6">
              <h2 className="font-bold">{t("api.yourKeys")}</h2>
              {newKey && (
                <div className="rounded-lg bg-sun/20 p-3 text-sm">
                  <p className="font-semibold">{t("api.copyNow")}</p>
                  <code className="mt-2 block break-all rounded bg-foam p-2 text-xs">{newKey}</code>
                </div>
              )}
              <ul className="space-y-3 text-sm">{keys?.length ? keys.map((k) => (
                <li key={k.id} className="flex items-start justify-between gap-2">
                  <div><p className="font-medium">{k.name}</p><p className="text-xs text-navy/72">{k.prefix}… · {k.revoked_at ? t("api.revoked") : k.last_used_at ? t("api.used", { date: date(k.last_used_at) }) : t("api.neverUsed")}</p></div>
                  {!k.revoked_at && <form action={revokeApiKey.bind(null, k.id)}><button className="text-xs text-coral">{t("api.revoke")}</button></form>}
                </li>
              )) : <li className="text-navy/70">{t("api.noKeys")}</li>}</ul>
              <form action={createApiKey} className="flex gap-2">
                <input name="name" placeholder={t("api.keyName")} className="input py-1.5!" aria-label={t("api.keyName")} />
                <button className="btn btn-primary btn-sm">{t("api.create")}</button>
              </form>
            </div>
            <div className="card space-y-3 p-6">
              <h2 className="font-bold">{t("api.webhook")}</h2>
              {error === "webhook" && <p className="text-sm text-coral">{t("api.webhookHttps")}</p>}
              <form action={saveWebhook} className="space-y-2">
                <input name="url" defaultValue={hook?.url ?? ""} placeholder="https://your-site.com/seasprite-hook" className="input" aria-label="Webhook URL" />
                <button className="btn btn-ghost btn-sm">{t("api.save")}</button>
              </form>
              {hook && <p className="break-all text-xs text-navy/72">{t("api.secret")} <code>{hook.secret}</code><br />{t("api.lastDelivery")} {hook.last_sent_at ? `${dateTime(hook.last_sent_at)} (HTTP ${hook.last_status})` : t("api.none")}</p>}
              {hook && (
                <form action={testWebhook}>
                  <button className="btn btn-ghost btn-sm">{t("api.sendTest")}</button>
                </form>
              )}
              {test && (
                <p className={`rounded-lg p-3 text-sm ${testOk ? "bg-kelp/15 text-kelp" : "bg-coral/10 text-coral"}`}>
                  {testOk ? t("api.testOk", { status: test }) : test === "0" ? t("api.testNoAnswer") : test === "none" ? t("api.testNoHook") : t("api.testFailed", { status: test })}
                </p>
              )}
              {retry && <p className="rounded-lg bg-sun/20 p-3 text-sm">{t("api.retrying", { count: String(retry.skus.length), time: dateTime(retry.next_attempt_at) })}</p>}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
