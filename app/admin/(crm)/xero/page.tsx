import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { AdminTitle } from "@/components/admin-ui";
import { Calculator } from "lucide-react";
import { dateTime, money } from "@/lib/format";
import { isMock, xeroConfigured } from "@/lib/xero/config";
import { xero } from "@/lib/xero/client";
import { receivables, xeroSettings } from "@/lib/xero/sync";
import { disconnectXero, retryErrors, retryJob, saveXeroSettings, sendAll, syncNow } from "@/app/admin/xero-actions";

export const metadata = { title: "Xero" };
export const dynamic = "force-dynamic";

type Account = { Code?: string; Name: string; Type: string; Class?: string; EnablePaymentsToAccount?: boolean; Status: string };

const ERRORS: Record<string, string> = {
  "not-configured": "Add XERO_CLIENT_ID and XERO_CLIENT_SECRET to the site's settings first (see the steps below).",
  state: "That sign-in link had expired. Click Connect Xero again.",
  access_denied: "Xero access wasn't allowed. Click Connect Xero again and choose Allow access.",
  "no-organisation": "That Xero login has no organisation to connect.",
};

export default async function XeroPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const sb = supabaseAdmin();
  const [{ data: conn }, settings, { data: jobs }, counts, owed] = await Promise.all([
    sb.from("xero_connection").select("tenant_name, connected_at, expires_at, last_error").eq("id", 1).maybeSingle(),
    xeroSettings(),
    sb.from("xero_queue").select("id, kind, local_id, status, attempts, last_error, note, updated_at").neq("status", "pending").order("updated_at", { ascending: false }).limit(15),
    Promise.all(["pending", "error", "done", "skipped"].map((s) => sb.from("xero_queue").select("id", { count: "exact", head: true }).eq("status", s).then((r) => [s, r.count ?? 0] as const))).then(Object.fromEntries),
    receivables(),
  ]);
  const { data: errorJobs } = await sb.from("xero_queue").select("id, kind, local_id, attempts, last_error, updated_at").eq("status", "error").order("updated_at", { ascending: false }).limit(50);
  let accounts: Account[] = [];
  let accountsError: string | null = null;
  if (conn) {
    try { accounts = ((await xero<{ Accounts: Account[] }>("/Accounts", { query: { where: 'Status=="ACTIVE"' } })).Accounts ?? []); }
    catch (e) { accountsError = (e as Error).message; }
  }
  const revenue = accounts.filter((a) => a.Code && (a.Class === "REVENUE" || a.Type === "REVENUE" || a.Type === "SALES"));
  const payable = accounts.filter((a) => a.Code && (a.Type === "BANK" || a.EnablePaymentsToAccount));
  const ran = sp.ran ? JSON.parse(sp.ran) as { done: number; skipped: number; errors: number; paidInXero: number; stopped: string | null } : null;
  const label = (kind: string, id: string) => kind === "invoice" ? <Link className="text-ocean" href={`/admin/orders/${id}`}>Order</Link> : kind === "contact" ? <Link className="text-ocean" href={`/admin/trade/${id}`}>Trade account</Link> : "Product";
  const select = (name: string, value: string, list: Account[], blank?: string) => list.length ? (
    <select id={name} name={name} defaultValue={value} className="input">
      {blank !== undefined && <option value="">{blank}</option>}
      {!list.some((a) => a.Code === value) && value && <option value={value}>{value} (not found in Xero)</option>}
      {list.map((a) => <option key={a.Code} value={a.Code}>{a.Code} · {a.Name}</option>)}
    </select>
  ) : <input id={name} name={name} defaultValue={value} className="input" placeholder={blank ? "Account code" : undefined} />;

  return (
    <>
      <AdminTitle icon={<Calculator className="size-6" aria-hidden />} sub="Accounts" title="Xero">
        {conn && <form action={syncNow}><button className="btn btn-primary">Sync now</button></form>}
      </AdminTitle>

      {sp.error && <p className="mb-6 rounded-xl bg-coral/10 p-4 text-sm text-coral">{ERRORS[sp.error] ?? `Xero said: ${sp.error}`}</p>}
      {sp.connected && <p className="mb-6 rounded-xl bg-kelp/10 p-4 text-sm text-kelp">Connected to {conn?.tenant_name}.{sp.many && " Your login has more than one organisation, and this one was chosen. If it's the wrong one, disconnect and reconnect, choosing only the right organisation in Xero."} Next, check the accounts below and send your products and trade accounts.</p>}
      {sp.saved && <p className="mb-6 rounded-xl bg-kelp/10 p-4 text-sm text-kelp">Saved.</p>}
      {sp.queued && <p className="mb-6 rounded-xl bg-kelp/10 p-4 text-sm text-kelp">{sp.queued} queued for Xero. Click Sync now, or they&rsquo;ll go within 5 minutes.</p>}
      {ran && <p className="mb-6 rounded-xl bg-foam p-4 text-sm">Sent {ran.done}, nothing to send for {ran.skipped}, {ran.errors} error{ran.errors === 1 ? "" : "s"}{ran.paidInXero ? `, ${ran.paidInXero} invoice(s) newly paid in Xero` : ""}.{ran.stopped && ` ${ran.stopped}`}</p>}
      {isMock() && <p className="mb-6 rounded-xl bg-sun/20 p-4 text-sm">Test mode: connected to a practice copy of Xero on this computer, not the real Xero.</p>}

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card space-y-4 p-6">
          <h2 className="font-bold">Connection</h2>
          {conn ? (
            <>
              <p><span className="pill bg-kelp/15 text-kelp">Connected</span> <span className="ml-2 font-semibold">{conn.tenant_name}</span></p>
              <p className="text-sm text-navy/70">Since {dateTime(conn.connected_at)}. The link renews itself; if nothing syncs for 60 days you&rsquo;ll need to reconnect.</p>
              {conn.last_error && <p className="rounded-xl bg-coral/10 p-3 text-sm text-coral">{conn.last_error}</p>}
              <div className="flex gap-2"><a href="/api/xero/connect" className="btn btn-ghost btn-sm">Reconnect</a><form action={disconnectXero}><button className="btn btn-ghost btn-sm text-coral">Disconnect</button></form></div>
            </>
          ) : xeroConfigured() ? (
            <>
              <p className="text-sm text-navy/70">Sign in to Xero and choose your organisation. We never see your Xero password.</p>
              <a href="/api/xero/connect" className="btn btn-primary">Connect Xero</a>
            </>
          ) : (
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-navy/75">
              <li>Go to developer.xero.com, choose New app, type &ldquo;Web app&rdquo;.</li>
              <li>Redirect URI: <code className="break-all rounded bg-foam px-1">{(process.env.NEXT_PUBLIC_SITE_URL || "https://your-site") + "/api/xero/callback"}</code></li>
              <li>Copy the client ID and secret into the site settings as XERO_CLIENT_ID and XERO_CLIENT_SECRET.</li>
              <li>Come back here and click Connect Xero.</li>
            </ol>
          )}
        </section>

        <section className="card space-y-3 p-6">
          <h2 className="font-bold">Money owed (from Xero)</h2>
          <p className="tnum text-3xl font-bold">{money(owed.outstanding_pence)}</p>
          <p className="text-sm text-navy/70">{owed.open_invoices} unpaid invoice{owed.open_invoices === 1 ? "" : "s"} from website and trade orders</p>
          <p className={`tnum text-lg font-semibold ${owed.overdue_pence ? "text-coral" : ""}`}>{money(owed.overdue_pence)} overdue</p>
          <p className="text-sm text-navy/70">{owed.overdue_invoices} invoice{owed.overdue_invoices === 1 ? "" : "s"} past the due date. Payment status is checked on every sync.</p>
        </section>

        <section className="card space-y-3 p-6">
          <h2 className="font-bold">Sync queue</h2>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            {[["Waiting", counts.pending], ["Errors", counts.error], ["Sent", counts.done], ["Nothing to send", counts.skipped]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-foam p-3"><dt className="text-navy/70">{k}</dt><dd className={`tnum text-xl font-bold ${k === "Errors" && Number(v) ? "text-coral" : ""}`}>{v}</dd></div>
            ))}
          </dl>
          <p className="text-sm text-navy/70">{settings.auto_sync ? "Runs by itself every 5 minutes." : "Automatic sync is off: use Sync now."}</p>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <form action={saveXeroSettings} className="card space-y-4 p-6">
          <h2 className="font-bold">How orders go into Xero</h2>
          {accountsError && <p className="rounded-xl bg-coral/10 p-3 text-sm text-coral">Couldn&rsquo;t load your Xero accounts: {accountsError}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="sales_account">Sales account</label>{select("sales_account", settings.sales_account, revenue)}</div>
            <div><label className="label" htmlFor="shipping_account">Delivery charges account</label>{select("shipping_account", settings.shipping_account, revenue)}</div>
            <div className="sm:col-span-2"><label className="label" htmlFor="payment_account">Card payments (Stripe) paid into</label>{select("payment_account", settings.payment_account, payable, "Don't record card payments")}
              <p className="mt-1 text-xs text-navy/70">Pick a Stripe clearing account (a bank account in Xero named &ldquo;Stripe&rdquo;). Stripe&rsquo;s payouts then reconcile against it with Xero&rsquo;s Stripe bank feed.</p></div>
            <div><label className="label" htmlFor="retail_contact">Website customers in Xero</label>
              <select id="retail_contact" name="retail_contact" defaultValue={settings.retail_contact} className="input">
                <option value="per_customer">One contact per customer</option><option value="single">One &ldquo;Online shop customers&rdquo; contact</option>
              </select></div>
            <div><label className="label" htmlFor="invoice_prefix">Invoice number prefix</label><input id="invoice_prefix" name="invoice_prefix" defaultValue={settings.invoice_prefix} className="input" /></div>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="auto_sync" defaultChecked={settings.auto_sync} /> Sync automatically every 5 minutes</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="sync_items" defaultChecked={settings.sync_items} /> Keep products and prices in Xero as items</label>
          <ul className="list-disc space-y-1 pl-5 text-xs text-navy/70">
            <li>Website orders become invoices once paid (prices include VAT); trade orders once you confirm them (prices ex VAT, 30-day terms where set).</li>
            <li>VAT is 20% standard rate on every line. A cancelled order voids its invoice, or raises a credit note if money was already paid.</li>
          </ul>
          <button className="btn btn-primary">Save</button>
        </form>

        <section className="card space-y-4 p-6">
          <h2 className="font-bold">Send existing records</h2>
          <p className="text-sm text-navy/70">New changes go across by themselves. Use these once after connecting, or to resend.</p>
          <div className="flex flex-wrap gap-2">
            <form action={sendAll.bind(null, "item")}><button className="btn btn-ghost btn-sm">Send all products</button></form>
            <form action={sendAll.bind(null, "contact")}><button className="btn btn-ghost btn-sm">Send all trade accounts</button></form>
          </div>
          <form action={sendAll.bind(null, "invoice")} className="flex flex-wrap items-end gap-2">
            <div><label className="label" htmlFor="since">Send orders placed since</label><input id="since" name="since" type="date" className="input" /></div>
            <button className="btn btn-ghost btn-sm">Send orders</button>
          </form>
        </section>
      </div>

      {!!errorJobs?.length && (
        <section className="card mt-6 p-6">
          <div className="flex items-center justify-between"><h2 className="font-bold text-coral">Needs attention</h2><form action={retryErrors}><button className="btn btn-ghost btn-sm">Retry all</button></form></div>
          <table className="table mt-3"><thead><tr><th>What</th><th>Problem</th><th>Tries</th><th></th></tr></thead>
            <tbody>{errorJobs.map((j) => (
              <tr key={j.id}><td>{label(j.kind, j.local_id)}</td><td className="text-sm">{j.last_error}</td><td>{j.attempts}</td>
                <td><form action={retryJob.bind(null, j.id)}><button className="text-sm font-semibold text-ocean">Retry</button></form></td></tr>
            ))}</tbody></table>
        </section>
      )}

      <section className="card mt-6 p-6">
        <h2 className="font-bold">Recent activity</h2>
        <table className="table mt-3"><thead><tr><th>When</th><th>What</th><th>Result</th></tr></thead>
          <tbody>{jobs?.length ? jobs.map((j) => (
            <tr key={j.id}><td className="whitespace-nowrap text-sm">{dateTime(j.updated_at)}</td><td>{label(j.kind, j.local_id)}</td>
              <td className="text-sm">{j.status === "done" ? <span className="text-kelp">Sent</span> : j.status === "error" ? <span className="text-coral">{j.last_error}</span> : <span className="text-navy/70">Not sent</span>}{j.note && <span className="text-navy/70"> · {j.note}</span>}</td></tr>
          )) : <tr><td colSpan={3} className="py-6 text-center text-navy/70">Nothing yet.</td></tr>}</tbody></table>
      </section>
    </>
  );
}
