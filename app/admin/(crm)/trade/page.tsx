import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { date } from "@/lib/format";
import { PageTitle } from "@/components/ui";
import { createTradeAccount } from "@/app/admin/actions";

const TONE: Record<string, string> = { pending: "bg-sun/20", approved: "bg-kelp/10 text-kelp", suspended: "bg-coral/10 text-coral", rejected: "bg-navy/10" };

export default async function TradeAccounts() {
  const { data } = await supabaseAdmin().from("trade_accounts").select("id, company_name, contact_name, email, status, price_tier, extra_discount_pct, created_at, all_catalogs, account_catalogs(catalog:catalogs(name)), api_keys(id, revoked_at)").order("created_at", { ascending: false });
  return (
    <>
      <PageTitle eyebrow="B2B" title="Trade accounts" />
      <form action={createTradeAccount} className="card mb-4 flex flex-wrap items-end gap-3 bg-white p-4">
        <div><label className="label" htmlFor="company_name">Add an account directly</label><input id="company_name" name="company_name" placeholder="Business name" required className="input" /></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" /></div>
        <button className="btn btn-primary btn-sm">Add account</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Business</th><th>Contact</th><th>Status</th><th>Tier</th><th>Catalogues</th><th className="text-right">Live keys</th><th>Since</th></tr></thead>
          <tbody>{(data ?? []).map((a) => (
            <tr key={a.id}>
              <td><Link href={`/admin/trade/${a.id}`} className="font-semibold text-ocean">{a.company_name}</Link></td>
              <td>{a.contact_name}<br /><span className="text-xs text-navy/50">{a.email}</span></td>
              <td><span className={`pill capitalize ${TONE[a.status]}`}>{a.status}</span></td>
              <td className="capitalize">{a.price_tier}{Number(a.extra_discount_pct) > 0 && ` −${a.extra_discount_pct}%`}</td>
              <td className="text-sm">{a.all_catalogs ? "Everything" : a.account_catalogs.map((c) => (c.catalog as unknown as { name: string }).name).join(", ") || "None yet"}</td>
              <td className="tnum text-right">{a.api_keys.filter((k) => !k.revoked_at).length}</td>
              <td>{date(a.created_at)}</td>
            </tr>
          ))}</tbody>
        </table>
        {!data?.length && <p className="py-10 text-center text-navy/50">No trade accounts yet.</p>}
      </div>
    </>
  );
}
