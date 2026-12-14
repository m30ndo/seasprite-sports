import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { receivables } from "@/lib/xero/sync";
import { gbp, salesByDay, stockRows } from "@/lib/hq/data";
import { Card, HqHeader, K, Section } from "../ui";

export const metadata = { title: "Money" };

export default async function HqMoney() {
  const [days, owed, rows, { data: conn }] = await Promise.all([
    salesByDay(28), receivables(), stockRows(),
    supabaseAdmin().from("xero_connection").select("tenant_name").eq("id", 1).maybeSingle(),
  ]);
  const weeks = [0, 1, 2, 3].map((w) => days.slice(days.length - 7 * (w + 1), days.length - 7 * w)).reverse();
  const wk = weeks.map((ds) => ({ retail: ds.reduce((n, d) => n + d.retail, 0), trade: ds.reduce((n, d) => n + d.trade, 0), from: ds[0]!.day }));
  const max = Math.max(1, ...wk.map((w) => w.retail + w.trade));
  const total = wk.reduce((n, w) => n + w.retail + w.trade, 0);
  const trade = wk.reduce((n, w) => n + w.trade, 0);
  const byBrand = new Map<string, number>();
  rows.filter((r) => r.track_stock).forEach((r) => { const b = r.product.brand?.name ?? "Other"; byBrand.set(b, (byBrand.get(b) ?? 0) + Math.max(0, r.stock_on_hand) * (r.trade_pence ?? 0)); });
  const brands = [...byBrand.entries()].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const bmax = Math.max(1, ...brands.map(([, v]) => v));
  return (
    <>
      <HqHeader title="Money" sub="Sales, what you're owed, and where your stock value sits" />
      <main className="relative -mt-10 px-4">
        <div className="grid grid-cols-2 gap-3">
          <Card><K>Owed to you</K><p className="display tnum mt-1 text-[1.9rem] leading-none">{gbp(owed.outstanding_pence)}</p><p className="mt-1 text-xs text-navy/70">{owed.open_invoices} open invoice{owed.open_invoices === 1 ? "" : "s"}</p></Card>
          <Card><K>Overdue</K><p className={`display tnum mt-1 text-[1.9rem] leading-none ${owed.overdue_pence ? "text-coral" : ""}`}>{gbp(owed.overdue_pence)}</p><p className="mt-1 text-xs text-navy/70">{owed.overdue_invoices} invoice{owed.overdue_invoices === 1 ? "" : "s"}</p></Card>
        </div>
        <p className="mt-2 px-1 text-xs text-navy/70">{conn ? `From Xero (${conn.tenant_name ?? "connected"}).` : <>Xero isn&rsquo;t connected yet. <Link href="/admin/xero" className="font-semibold text-ocean">Connect in admin</Link>.</>}</p>

        <Section title="Last 4 weeks">
          <Card>
            <div className="flex items-end justify-between"><div><K>Total</K><p className="display tnum text-3xl">{gbp(total)}</p></div><p className="text-right text-xs text-navy/70">Trade {gbp(trade)}<br />Shop {gbp(total - trade)}</p></div>
            <ul className="mt-4 flex h-40 items-end gap-3" aria-label="Sales by week">
              {wk.map((w) => (
                <li key={w.from} className="flex h-full flex-1 flex-col justify-end gap-1 text-center">
                  <span className="tnum text-[11px] font-semibold">{gbp(w.retail + w.trade)}</span>
                  <span className="flex flex-col overflow-hidden rounded-xl" style={{ height: `${((w.retail + w.trade) / max) * 100}%`, minHeight: 4 }}>
                    <span className="bg-ocean/35" style={{ flex: w.retail || 0.0001 }} /><span className="bg-ocean" style={{ flex: w.trade || 0.0001 }} />
                  </span>
                  <span className="text-[11px] text-navy/70">{new Date(w.from).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex gap-4 text-xs text-navy/70"><span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-ocean" />Trade</span><span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-ocean/35" />Shop</span></p>
          </Card>
        </Section>

        <Section title="Stock value by brand">
          <Card className="space-y-3">
            {brands.map(([b, v]) => (
              <div key={b}>
                <div className="flex justify-between text-sm"><span className="font-semibold">{b}</span><span className="tnum">{gbp(v)}</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-foam"><div className="h-full rounded-full bg-ocean" style={{ width: `${(v / bmax) * 100}%` }} /></div>
              </div>
            ))}
          </Card>
        </Section>
      </main>
    </>
  );
}
