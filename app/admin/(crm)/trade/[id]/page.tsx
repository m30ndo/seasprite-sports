import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { date, dateTime, money } from "@/lib/format";
import { OrderPill } from "@/components/ui";
import { AdminTitle, Avatar } from "@/components/admin-ui";
import { ArrowLeft, KeyRound, MessageSquareText, Receipt, Users } from "lucide-react";
import { addNote, addTradeUser, removeTradeUser, revokeKeyAdmin, saveTradeAccount } from "@/app/admin/actions";

export default async function TradeAccountPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = supabaseAdmin();
  const [{ data: a }, { data: catalogs }, { data: users }, { data: keys }, { data: orders }, { data: notes }, { data: hook }] = await Promise.all([
    sb.from("trade_accounts").select("*, account_catalogs(catalog_id)").eq("id", id).maybeSingle(),
    sb.from("catalogs").select("id, name, description").order("name"),
    sb.from("trade_users").select("user_id, created_at").eq("account_id", id),
    sb.from("api_keys").select("id, name, prefix, last_used_at, revoked_at, created_at").eq("account_id", id).order("created_at", { ascending: false }),
    sb.from("orders").select("id, number, status, total_pence, created_at").eq("account_id", id).order("created_at", { ascending: false }).limit(10),
    sb.from("activities").select("id, kind, body, created_at").eq("account_id", id).order("created_at", { ascending: false }).limit(30),
    sb.from("webhooks").select("url, last_status, last_sent_at, failing_since, retry:webhook_deliveries(skus, status)").eq("account_id", id).maybeSingle(),
  ]);
  if (!a) notFound();
  const emails = new Map<string, string>();
  for (const u of users ?? []) { const { data } = await sb.auth.admin.getUserById(u.user_id); if (data.user?.email) emails.set(u.user_id, data.user.email); }
  const chosen = new Set(a.account_catalogs.map((c: { catalog_id: string }) => c.catalog_id));
  const field = (name: string, label: string, value: string | null, type = "text") => (
    <div><label className="label" htmlFor={name}>{label}</label><input id={name} name={name} type={type} defaultValue={value ?? ""} className="input" /></div>
  );
  return (
    <>
      <Link href="/admin/trade" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy/70 hover:text-ocean"><ArrowLeft className="size-4" aria-hidden />All trade accounts</Link>
      <AdminTitle title={a.company_name} icon={<span className="display text-xl">{a.company_name.split(/\s+/).slice(0, 2).map((w: string) => w[0]).join("").toUpperCase()}</span>} sub={`Trade account since ${date(a.created_at)}${a.contact_name ? ` · ${a.contact_name}` : ""}`}>
        <span className={`pill capitalize ${a.status === "approved" ? "bg-kelp/15 text-kelp" : a.status === "pending" ? "bg-sun/20 text-sun-ink" : a.status === "suspended" ? "bg-coral/10 text-coral" : "bg-navy/8"}`}>{a.status}</span>
        <span className="pill bg-navy text-white capitalize">{a.price_tier}{Number(a.extra_discount_pct) > 0 ? ` −${a.extra_discount_pct}%` : ""}</span>
      </AdminTitle>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[["Recent orders", String(orders?.length ?? 0)], ["Spend (last 10)", money((orders ?? []).filter((o) => !["cancelled", "refunded"].includes(o.status)).reduce((n, o) => n + o.total_pence, 0))], ["Live API keys", String((keys ?? []).filter((k) => !k.revoked_at).length)]].map(([l, v]) => (
          <div key={l} className="card p-5"><p className="text-sm text-navy/72">{l}</p><p className="display tnum mt-2 text-3xl normal-case!">{v}</p></div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <form action={saveTradeAccount.bind(null, a.id)} className="card grid content-start gap-4 p-6 md:grid-cols-2">
          <h2 className="font-bold md:col-span-2">Account details</h2>
          {field("company_name", "Business name", a.company_name)}
          {field("contact_name", "Contact", a.contact_name)}
          {field("email", "Email", a.email, "email")}
          {field("phone", "Phone", a.phone)}
          {field("website", "Website", a.website)}
          {field("vat_number", "VAT number", a.vat_number)}
          <div><label className="label" htmlFor="status">Status</label><select id="status" name="status" defaultValue={a.status} className="input"><option value="pending">Pending</option><option value="approved">Approved</option><option value="suspended">Suspended</option><option value="rejected">Rejected</option></select></div>
          <div><label className="label" htmlFor="price_tier">Price tier</label><select id="price_tier" name="price_tier" defaultValue={a.price_tier} className="input"><option value="trade">Standard trade</option><option value="dealer">Dealer (volume)</option></select></div>
          {field("extra_discount_pct", "Extra discount %", String(a.extra_discount_pct), "number")}
          <div><label className="label" htmlFor="payment_terms">Payment terms</label><select id="payment_terms" name="payment_terms" defaultValue={a.payment_terms} className="input"><option value="proforma">Pro forma</option><option value="net30">30 days</option><option value="card">Card</option></select></div>
          <fieldset className="md:col-span-2">
            <legend className="label">Catalogues this account (and its API keys) can see</legend>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="all_catalogs" defaultChecked={a.all_catalogs} /> Everything sold to trade</label>
            <div className="flex flex-wrap gap-2">{catalogs?.map((c) => <label key={c.id} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm has-checked:border-ocean has-checked:bg-ocean/5"><input type="checkbox" name="catalog_ids" value={c.id} defaultChecked={chosen.has(c.id)} /> {c.name}</label>)}</div>
            <Link href="/admin/catalogs" className="mt-2 inline-block text-xs text-ocean">Manage catalogues →</Link>
          </fieldset>
          <div className="md:col-span-2"><label className="label" htmlFor="notes">Internal notes</label><textarea id="notes" name="notes" defaultValue={a.notes ?? ""} rows={3} className="input" /></div>
          <div><button className="btn btn-primary">Save account</button></div>
        </form>
        <aside className="space-y-4">
          <div className="card p-5">
            <p className="flex items-center gap-2 font-bold"><Users className="size-4 text-ocean" aria-hidden />Logins</p>
            <ul className="mt-3 space-y-2 text-sm">{users?.map((u) => (
              <li key={u.user_id} className="flex items-center gap-2"><Avatar name={emails.get(u.user_id)} /><span className="min-w-0 flex-1 truncate">{emails.get(u.user_id) ?? u.user_id}</span><form action={removeTradeUser.bind(null, a.id, u.user_id)}><button className="text-xs text-coral">Remove</button></form></li>
            ))}{!users?.length && <li className="text-navy/70">No logins yet.</li>}</ul>
            <form action={addTradeUser.bind(null, a.id)} className="mt-3 flex gap-2"><input name="email" type="email" placeholder="email to invite" required className="input py-1.5!" aria-label="Email" /><button className="btn btn-ghost btn-sm">Add</button></form>
          </div>
          <div className="card p-5">
            <p className="flex items-center gap-2 font-bold"><KeyRound className="size-4 text-ocean" aria-hidden />API access</p>
            <ul className="mt-3 space-y-2 text-sm">{keys?.map((k) => (
              <li key={k.id} className="flex justify-between gap-2"><span>{k.name} <span className="text-xs text-navy/70">{k.prefix}… · {k.revoked_at ? "revoked" : k.last_used_at ? `used ${dateTime(k.last_used_at)}` : "unused"}</span></span>{!k.revoked_at && <form action={revokeKeyAdmin.bind(null, a.id, k.id)}><button className="text-xs text-coral">Revoke</button></form>}</li>
            ))}{!keys?.length && <li className="text-navy/70">The customer creates keys in their portal.</li>}</ul>
            {hook && <p className="mt-2 break-all text-xs text-navy/70">Webhook: {hook.url} {hook.last_sent_at && `(last HTTP ${hook.last_status})`}</p>}
            {hook?.failing_since && (() => {
              const waiting = (hook.retry as { skus: string[]; status: string }[] | null)?.find((r) => r.status === "pending");
              return <p className="mt-1 text-xs font-semibold text-coral">Their server hasn&apos;t accepted stock updates since {dateTime(hook.failing_since)}.{waiting ? ` ${waiting.skus.length} product line(s) waiting to resend.` : " We've stopped resending; they'll catch up next time they check the feed."}</p>;
            })()}
          </div>
          <div className="card p-5">
            <p className="flex items-center gap-2 font-bold"><Receipt className="size-4 text-ocean" aria-hidden />Orders</p>
            <ul className="mt-3 space-y-2 text-sm">{orders?.map((o) => <li key={o.id} className="flex items-center justify-between gap-2"><Link href={`/admin/orders/${o.id}`} className="font-semibold text-ocean hover:underline">#{o.number}</Link><OrderPill status={o.status} label={o.status.replace("_", " ")} /><span className="tnum ml-auto font-semibold">{money(o.total_pence)}</span></li>)}{!orders?.length && <li className="text-navy/70">None yet.</li>}</ul>
          </div>
          <div className="card p-5">
            <p className="flex items-center gap-2 font-bold"><MessageSquareText className="size-4 text-ocean" aria-hidden />Activity</p>
            <form action={addNote.bind(null, a.id)} className="mt-2 space-y-2">
              <div className="flex gap-2"><select name="kind" className="input w-auto! py-1.5!" aria-label="Type"><option value="note">Note</option><option value="call">Call</option><option value="email">Email</option><option value="meeting">Meeting</option></select><input name="body" placeholder="What happened?" className="input py-1.5!" aria-label="Note" /></div>
              <button className="btn btn-ghost btn-sm">Log it</button>
            </form>
            <ul className="mt-3 space-y-2 text-sm">{notes?.map((n) => <li key={n.id}><span className="text-xs text-navy/70">{dateTime(n.created_at)} · {n.kind}</span><br />{n.body}</li>)}</ul>
          </div>
        </aside>
      </div>
    </>
  );
}
