import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { date, money } from "@/lib/format";
import { PageTitle } from "@/components/ui";
import { receivables } from "@/lib/xero/sync";

export default async function Overview() {
  const sb = supabaseAdmin();
  const [{ data: variants }, { data: orders }, { data: pending }, { count: apiCalls }] = await Promise.all([
    sb.from("variants").select("id, sku, title, track_stock, stock_on_hand, stock_due, trade_pence, rrp_pence, product:products(name, id)").eq("active", true),
    sb.from("orders").select("id, number, channel, status, name, total_pence, created_at").order("created_at", { ascending: false }).limit(8),
    sb.from("trade_accounts").select("id, company_name, created_at").eq("status", "pending").order("created_at"),
    sb.from("api_requests").select("id", { count: "exact", head: true }).gte("created_at", new Date(Date.now() - 86400_000).toISOString()),
  ]);
  const [{ data: xeroConn }, owed, { count: xeroErrors }] = await Promise.all([
    sb.from("xero_connection").select("tenant_name").eq("id", 1).maybeSingle(), receivables(),
    sb.from("xero_queue").select("id", { count: "exact", head: true }).eq("status", "error"),
  ]);
  const tracked = (variants ?? []).filter((v) => v.track_stock);
  const units = tracked.reduce((n, v) => n + Math.max(0, v.stock_on_hand), 0);
  const due = tracked.reduce((n, v) => n + v.stock_due, 0);
  const value = tracked.reduce((n, v) => n + Math.max(0, v.stock_on_hand) * (v.trade_pence ?? 0), 0);
  const low = tracked.filter((v) => v.stock_on_hand > 0 && v.stock_on_hand <= 2).length;
  const out = tracked.filter((v) => v.stock_on_hand <= 0 && v.stock_due === 0).length;
  const toAction = (orders ?? []).filter((o) => o.status === "submitted" || o.status === "paid");
  return (
    <>
      <PageTitle eyebrow="Seasprite admin" title="Overview" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[["Units in stock", units.toLocaleString("en-GB")], ["Stock value (trade)", money(value)], ["Units due in", due], ["Low stock lines", low], ["API calls, 24h", apiCalls ?? 0]].map(([k, v]) => (
          <div key={String(k)} className="card p-5"><p className="text-sm text-navy/60">{k}</p><p className="tnum mt-1 text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <Link href="/admin/xero" className="card mt-4 flex flex-wrap items-center gap-x-8 gap-y-2 p-5 hover:border-ocean">
        <span className="font-bold">Xero</span>
        {xeroConn ? <>
          <span className="text-sm text-navy/60">{xeroConn.tenant_name}</span>
          <span className="tnum">Owed <b>{money(owed.outstanding_pence)}</b></span>
          <span className={`tnum ${owed.overdue_pence ? "text-coral" : ""}`}>Overdue <b>{money(owed.overdue_pence)}</b> ({owed.overdue_invoices})</span>
          {!!xeroErrors && <span className="pill bg-coral/10 text-coral">{xeroErrors} sync problem{xeroErrors === 1 ? "" : "s"}</span>}
        </> : <span className="text-sm text-navy/60">Not connected. Connect Xero to send orders, customers and products to your accounts automatically →</span>}
      </Link>
      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <div className="flex justify-between"><h2 className="font-bold">Latest orders</h2><Link href="/admin/orders" className="text-sm text-ocean">All orders</Link></div>
          <table className="table mt-3"><tbody>{(orders ?? []).map((o) => (
            <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="font-semibold text-ocean">#{o.number}</Link></td><td>{o.name}</td><td><span className={`pill ${o.channel === "trade" ? "bg-navy/10" : "bg-ocean/10 text-ocean"}`}>{o.channel}</span></td><td className="capitalize">{o.status.replace("_", " ")}</td><td className="tnum text-right">{money(o.total_pence)}</td></tr>
          ))}</tbody></table>
          {toAction.length > 0 && <p className="mt-3 text-sm text-coral">{toAction.length} order(s) need picking or confirming.</p>}
        </section>
        <section className="card p-5">
          <h2 className="font-bold">Trade applications</h2>
          {pending?.length ? <ul className="mt-3 space-y-2">{pending.map((a) => <li key={a.id}><Link href={`/admin/trade/${a.id}`} className="font-semibold text-ocean">{a.company_name}</Link> <span className="text-sm text-navy/50">applied {date(a.created_at)}</span></li>)}</ul>
            : <p className="mt-3 text-sm text-navy/50">None waiting.</p>}
          <h2 className="mt-6 font-bold">Stock to watch</h2>
          <p className="mt-2 text-sm text-navy/70">{low} lines are down to 1–2 units and {out} tracked lines are out with nothing due. <Link href="/admin/stock?filter=low" className="text-ocean">Review stock →</Link></p>
        </section>
      </div>
    </>
  );
}
