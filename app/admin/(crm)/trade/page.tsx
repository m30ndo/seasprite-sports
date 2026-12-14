import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { date } from "@/lib/format";
import { createTradeAccount } from "@/app/admin/actions";
import { AdminTitle, Avatar, EmptyRow, SearchField, Segmented, TableCard, Toolbar } from "@/components/admin-ui";
import { Building2, KeyRound, Plus } from "lucide-react";

const TONE: Record<string, string> = { pending: "bg-sun/20 text-sun-ink", approved: "bg-kelp/15 text-kelp", suspended: "bg-coral/10 text-coral", rejected: "bg-navy/8 text-navy/75" };
const STATES = ["pending", "approved", "suspended", "rejected"] as const;

export default async function TradeAccounts({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const sp = await searchParams;
  const { data } = await supabaseAdmin().from("trade_accounts").select("id, company_name, contact_name, email, status, price_tier, extra_discount_pct, created_at, all_catalogs, account_catalogs(catalog:catalogs(name)), api_keys(id, revoked_at)").order("created_at", { ascending: false });
  const all = data ?? [];
  let rows = sp.status ? all.filter((a) => a.status === sp.status) : all;
  if (sp.q) { const q = sp.q.toLowerCase(); rows = rows.filter((a) => `${a.company_name} ${a.contact_name ?? ""} ${a.email}`.toLowerCase().includes(q)); }
  const qs = (status?: string) => "?" + new URLSearchParams(Object.entries({ q: sp.q, status }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <AdminTitle title="Trade accounts" icon={<Building2 className="size-6" aria-hidden />} sub="Shops and clubs buying at trade prices, and what their API keys can see." />
      <details className="group card mb-4 overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
          <span className="grid size-8 place-items-center rounded-lg bg-ocean text-white transition group-open:rotate-45"><Plus className="size-4" aria-hidden /></span>
          Add an account directly
          <span className="text-sm font-normal text-navy/70">Skips the application form and starts approved. Add their logins on the next screen.</span>
        </summary>
        <form action={createTradeAccount} className="flex flex-wrap items-end gap-3 border-t border-mist px-5 py-4">
          <div className="min-w-60 flex-1"><label className="label" htmlFor="company_name">Business name</label><input id="company_name" name="company_name" required className="input" /></div>
          <div className="min-w-60 flex-1"><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" /></div>
          <button className="btn btn-primary">Add account</button>
        </form>
      </details>
      <Toolbar>
        <SearchField value={sp.q} placeholder="Business, contact or email" hidden={{ status: sp.status }} />
        <Segmented label="Status" options={[{ href: qs(), label: "All", on: !sp.status, count: all.length },
          ...STATES.map((s) => ({ href: qs(s), label: s[0]!.toUpperCase() + s.slice(1), on: sp.status === s, count: all.filter((a) => a.status === s).length }))]} />
      </Toolbar>
      <TableCard empty={!rows.length && <EmptyRow icon={<Building2 className="size-6" aria-hidden />} title="No trade accounts here" text="Applications from the Trade page land here for you to approve." />}>
        <table className="table">
          <thead><tr><th>Business</th><th>Status</th><th>Price tier</th><th>Catalogues</th><th className="text-right">API keys</th><th>Since</th></tr></thead>
          <tbody>{rows.map((a) => {
            const keys = a.api_keys.filter((k) => !k.revoked_at).length;
            const cats = a.account_catalogs.map((c) => (c.catalog as unknown as { name: string }).name);
            return (
              <tr key={a.id}>
                <td><Link href={`/admin/trade/${a.id}`} className="group flex items-center gap-3"><Avatar name={a.company_name} tone="navy" /><span className="min-w-0"><span className="block font-semibold group-hover:text-ocean">{a.company_name}</span><span className="block truncate text-xs text-navy/70">{[a.contact_name, a.email].filter(Boolean).join(" · ")}</span></span></Link></td>
                <td><span className={`pill capitalize ${TONE[a.status] ?? ""}`}>{a.status}</span></td>
                <td className="text-sm capitalize">{a.price_tier}{Number(a.extra_discount_pct) > 0 && <span className="pill ml-2 bg-kelp/15 text-kelp">−{a.extra_discount_pct}%</span>}</td>
                <td className="text-sm">{a.all_catalogs ? <span className="pill bg-ocean/10 text-ocean">Everything</span> : cats.length ? <span className="flex flex-wrap gap-1">{cats.map((c) => <span key={c} className="pill bg-foam">{c}</span>)}</span> : <span className="text-navy/70">None yet</span>}</td>
                <td className="text-right">{keys ? <span className="tnum inline-flex items-center gap-1 font-semibold"><KeyRound className="size-3.5 text-ocean" aria-hidden />{keys}</span> : <span className="text-navy/70">–</span>}</td>
                <td className="text-sm whitespace-nowrap">{date(a.created_at)}</td>
              </tr>
            );
          })}</tbody>
        </table>
      </TableCard>
    </>
  );
}
