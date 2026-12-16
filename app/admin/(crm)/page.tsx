import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { requireSection } from "@/lib/auth";
import { date, money } from "@/lib/format";
import { OrderPill, Stat } from "@/components/ui";
import { Activity, ArrowRight, Boxes, Calculator, CalendarClock, Plus, PoundSterling, TriangleAlert } from "lucide-react";
import { receivables } from "@/lib/xero/sync";

export default async function Overview() {
  await requireSection("overview");
  const sb = supabaseAdmin();
  const [{ data: variants }, { data: orders }, { data: pending }, { count: apiCalls }] = await Promise.all([
    sb.from("variants").select("id, sku, title, track_stock, stock_on_hand, stock_due, trade_pence, rrp_pence, product:products(name, id, brand:brands(name))").eq("active", true),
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
  const healthy = tracked.filter((v) => v.stock_on_hand > 2).length;
  const dueOnly = tracked.filter((v) => v.stock_on_hand <= 0 && v.stock_due > 0).length;
  const health = [
    { label: "In stock", n: healthy, cls: "bg-kelp" }, { label: "Low (1–2)", n: low, cls: "bg-sun" },
    { label: "Out, due in", n: dueOnly, cls: "bg-ocean" }, { label: "Out, none due", n: out, cls: "bg-coral" },
  ];
  const totalLines = Math.max(1, health.reduce((n, h) => n + h.n, 0));
  const byBrand = new Map<string, number>();
  tracked.forEach((v) => {
    const prod = v.product as unknown as { brand?: { name: string } | null } | null;
    const b = prod?.brand?.name ?? "Other";
    byBrand.set(b, (byBrand.get(b) ?? 0) + Math.max(0, v.stock_on_hand));
  });
  const brandRows = [...byBrand.entries()].sort((a, b) => b[1] - a[1]);
  const brandMax = Math.max(1, ...brandRows.map(([, n]) => n));
  const hour = new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/London" });
  const greet = Number(hour) < 12 ? "Good morning" : Number(hour) < 18 ? "Good afternoon" : "Good evening";
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-navy/55">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" })}</p>
          <h1 className="display mt-1 text-4xl">{greet}</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/stock" className="btn btn-ghost btn-sm bg-white"><Boxes className="size-4" aria-hidden />Update stock</Link>
          <Link href="/admin/products/new" className="btn btn-primary btn-sm"><Plus className="size-4" aria-hidden />New product</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat tone="dark" label="Stock value (trade)" value={`£${Math.round(value / 100).toLocaleString("en-GB")}`} icon={<PoundSterling className="size-5" aria-hidden />} hint={`${units.toLocaleString("en-GB")} units on hand`} />
        <Stat label="Units in stock" value={units.toLocaleString("en-GB")} icon={<Boxes className="size-5" aria-hidden />} />
        <Stat label="Units due in" value={due} icon={<CalendarClock className="size-5" aria-hidden />} />
        <Stat label="Low stock lines" value={low} icon={<TriangleAlert className="size-5" aria-hidden />} hint="1–2 units left" />
        <Stat label="API calls, 24h" value={apiCalls ?? 0} icon={<Activity className="size-5" aria-hidden />} />
      </div>

      <Link href="/admin/xero" className="group mt-4 flex flex-wrap items-center gap-x-8 gap-y-2 rounded-[20px] border border-line bg-white p-5 transition hover:border-ocean/40 hover:shadow-soft">
        <span className="grid size-10 place-items-center rounded-xl bg-[#13b5ea]/10 text-[#0b7fa6]"><Calculator className="size-5" aria-hidden /></span>
        <span className="font-bold">Xero</span>
        {xeroConn ? <>
          <span className="text-sm text-navy/60">{xeroConn.tenant_name}</span>
          <span className="tnum">Owed <b>{money(owed.outstanding_pence)}</b></span>
          <span className={`tnum ${owed.overdue_pence ? "text-coral" : ""}`}>Overdue <b>{money(owed.overdue_pence)}</b> ({owed.overdue_invoices})</span>
          {!!xeroErrors && <span className="pill bg-coral/10 text-coral">{xeroErrors} sync problem{xeroErrors === 1 ? "" : "s"}</span>}
        </> : <span className="text-sm text-navy/60">Not connected. Connect Xero to send orders, customers and products to your accounts automatically.</span>}
        <ArrowRight className="ml-auto size-5 text-navy/30 transition group-hover:translate-x-1 group-hover:text-ocean" aria-hidden />
      </Link>

      <div className="mt-6 grid gap-6 xl:grid-cols-12">
        <section className="card overflow-hidden xl:col-span-7">
          <div className="flex items-center justify-between px-5 pt-5"><h2 className="font-bold">Latest orders</h2><Link href="/admin/orders" className="text-sm font-semibold text-ocean hover:underline">All orders</Link></div>
          {toAction.length > 0 && <p className="mx-5 mt-3 flex items-center gap-2 rounded-xl bg-sun/15 px-3 py-2 text-sm font-medium text-sun-ink"><TriangleAlert className="size-4" aria-hidden />{toAction.length} order{toAction.length === 1 ? "" : "s"} need picking or confirming</p>}
          <div className="mt-3 overflow-x-auto"><table className="table"><tbody>{(orders ?? []).map((o) => (
            <tr key={o.id}><td className="pl-5"><Link href={`/admin/orders/${o.id}`} className="font-semibold text-ocean hover:underline">#{o.number}</Link></td><td className="font-medium">{o.name}</td><td><span className={`pill ${o.channel === "trade" ? "bg-navy text-white" : "bg-ocean/10 text-ocean"}`}>{o.channel}</span></td><td><OrderPill status={o.status} label={o.status.replace("_", " ").replace(/^./, (c: string) => c.toUpperCase())} /></td><td className="tnum pr-5 text-right font-semibold">{money(o.total_pence)}</td></tr>
          ))}</tbody></table></div>
        </section>

        <section className="card p-5 xl:col-span-5">
          <div className="flex items-center justify-between"><h2 className="font-bold">Stock health</h2><Link href="/admin/stock?filter=low" className="text-sm font-semibold text-ocean hover:underline">Review stock</Link></div>
          <p className="mt-1 text-sm text-navy/55">{tracked.length} tracked lines</p>
          <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-foam" role="img" aria-label={health.map((h) => `${h.label}: ${h.n}`).join(", ")}>
            {health.map((h) => <span key={h.label} className={h.cls} style={{ width: `${(h.n / totalLines) * 100}%` }} />)}
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3 text-sm">
            {health.map((h) => <li key={h.label} className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${h.cls}`} aria-hidden /><span className="text-navy/70">{h.label}</span><b className="tnum ml-auto">{h.n}</b></li>)}
          </ul>
          <h3 className="mt-7 text-sm font-bold">Units on hand by brand</h3>
          <ul className="mt-3 space-y-2.5">
            {brandRows.map(([b, n]) => (
              <li key={b} className="grid grid-cols-[110px_1fr_48px] items-center gap-3 text-sm">
                <span className="truncate text-navy/70">{b}</span>
                <span className="h-2 overflow-hidden rounded-full bg-foam"><span className="block h-full rounded-full bg-ocean" style={{ width: `${(n / brandMax) * 100}%` }} /></span>
                <span className="tnum text-right font-semibold">{n}</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-7 text-sm font-bold">Trade applications</h3>
          {pending?.length ? <ul className="mt-2 space-y-2">{pending.map((a) => <li key={a.id} className="flex items-center justify-between gap-3 rounded-xl bg-foam px-3 py-2"><Link href={`/admin/trade/${a.id}`} className="font-semibold text-ocean">{a.company_name}</Link> <span className="text-xs text-navy/50">applied {date(a.created_at)}</span></li>)}</ul>
            : <p className="mt-2 text-sm text-navy/50">None waiting.</p>}
        </section>
      </div>
    </>
  );
}
