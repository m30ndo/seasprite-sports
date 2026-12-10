import Link from "next/link";
import { currentUser, tradeAccountFor } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { date, SITE } from "@/lib/format";
import { createApiKey, revokeApiKey, saveWebhook } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Stock API" };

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

export default async function ApiPage({ searchParams }: { searchParams: Promise<{ new?: string; error?: string }> }) {
  const { new: newKey, error } = await searchParams;
  const user = await currentUser();
  const account = user ? await tradeAccountFor(user.id) : null;
  const approved = account?.status === "approved";
  const sb = supabaseAdmin();
  const [{ data: keys }, { data: hook }] = approved
    ? await Promise.all([
        sb.from("api_keys").select("id, name, prefix, last_used_at, revoked_at, created_at").eq("account_id", account!.id).order("created_at", { ascending: false }),
        sb.from("webhooks").select("url, secret, last_status, last_sent_at").eq("account_id", account!.id).maybeSingle(),
      ])
    : [{ data: null }, { data: null }];
  const base = `${SITE.url}/api/v1`;

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[1fr_340px]">
      <article className="min-w-0 space-y-6 [&_code]:rounded [&_code]:bg-foam [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-deep [&_pre]:p-4 [&_pre]:text-[13px] [&_pre]:text-white">
        <div><p className="eyebrow text-ocean">For retailers</p><h1 className="display mt-1 text-4xl">Seasprite stock API</h1></div>
        <p>Show our live UK stock on your own website, or keep your shop system in sync. Every trade account gets API keys that only see the catalogues we&rsquo;ve set up for you, priced at your trade terms.</p>

        <h2>Authentication</h2>
        <p>Send your key in the <code>Authorization</code> header. Keep it on your server: anyone with the key can see your trade prices.</p>
        <pre>{`curl ${base}/stock \\\n  -H "Authorization: Bearer ss_live_…"`}</pre>

        <h2>Endpoints</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li><code>GET /api/v1/stock</code>: every line in your catalogue. Filters: <code>brand=ezzy</code>, <code>in_stock=true</code>, <code>updated_since=2026-12-10T09:00:00Z</code>. Add <code>format=csv</code> for a CSV feed.</li>
          <li><code>GET /api/v1/stock/&#123;sku&#125;</code>: one line by SKU.</li>
          <li><code>GET /api/v1/account</code>: your company, price tier and catalogues.</li>
        </ul>
        <pre>{sample}</pre>

        <h2>Stock status</h2>
        <p><code>in_stock</code>, <code>low_stock</code> (2 or fewer), <code>due_in</code> (none on the shelf, more on order: see <code>due_quantity</code> and <code>due</code>), <code>special_order</code>, <code>on_request</code> (we don&rsquo;t keep a live count: call us), <code>out_of_stock</code>. <code>on_hand</code> is null when we don&rsquo;t keep a count for that line.</p>

        <h2>Keeping in sync</h2>
        <p>Either poll <code>/stock?updated_since=</code> with the time of your last successful call (up to 120 requests a minute), or add a webhook. When stock changes on a line you can see, we POST <code>{`{"event":"stock.updated","sent_at":"…","items":[…]}`}</code> to your URL, signed with <code>X-Seasprite-Signature: sha256=HMAC(body, your webhook secret)</code>.</p>
      </article>

      <aside className="space-y-6">
        {!user && <div className="card p-6"><p className="font-semibold">Have a trade account?</p><p className="mt-1 text-sm text-navy/70">Sign in to create API keys.</p><Link href="/signin?next=/trade/api" className="btn btn-primary btn-sm mt-4">Sign in</Link></div>}
        {user && !approved && <div className="card p-6 text-sm">API keys are available once your trade account is approved. <Link href="/trade/apply" className="font-semibold text-ocean">Apply here</Link>.</div>}
        {approved && (
          <>
            <div className="card space-y-4 p-6">
              <h2 className="font-bold">Your API keys</h2>
              {newKey && (
                <div className="rounded-lg bg-sun/20 p-3 text-sm">
                  <p className="font-semibold">Copy this key now. We won&rsquo;t show it again.</p>
                  <code className="mt-2 block break-all rounded bg-white p-2 text-xs">{newKey}</code>
                </div>
              )}
              <ul className="space-y-3 text-sm">{keys?.length ? keys.map((k) => (
                <li key={k.id} className="flex items-start justify-between gap-2">
                  <div><p className="font-medium">{k.name}</p><p className="text-xs text-navy/60">{k.prefix}… · {k.revoked_at ? "revoked" : k.last_used_at ? `used ${date(k.last_used_at)}` : "never used"}</p></div>
                  {!k.revoked_at && <form action={revokeApiKey.bind(null, k.id)}><button className="text-xs text-coral">Revoke</button></form>}
                </li>
              )) : <li className="text-navy/50">No keys yet.</li>}</ul>
              <form action={createApiKey} className="flex gap-2">
                <input name="name" placeholder="Key name, e.g. Website" className="input py-1.5!" aria-label="Key name" />
                <button className="btn btn-primary btn-sm">Create</button>
              </form>
            </div>
            <div className="card space-y-3 p-6">
              <h2 className="font-bold">Webhook</h2>
              {error === "webhook" && <p className="text-sm text-coral">Webhook URLs must start with https://</p>}
              <form action={saveWebhook} className="space-y-2">
                <input name="url" defaultValue={hook?.url ?? ""} placeholder="https://your-site.com/seasprite-hook" className="input" aria-label="Webhook URL" />
                <button className="btn btn-ghost btn-sm">Save</button>
              </form>
              {hook && <p className="break-all text-xs text-navy/60">Signing secret: <code>{hook.secret}</code><br />Last delivery: {hook.last_sent_at ? `${date(hook.last_sent_at)} (HTTP ${hook.last_status})` : "none yet"}</p>}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
