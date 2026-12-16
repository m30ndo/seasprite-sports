import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { requireStaff } from "@/lib/auth";
import { OrderPill } from "@/components/ui";
import { gbp, OPEN, salesByDay, stockRows, stockTotals } from "@/lib/hq/data";
import { receivables } from "@/lib/xero/sync";
import { Card, HqHeader, K, Section } from "./ui";
import { Count } from "./fx";
import { AlertTriangle, ChevronRight, LayoutDashboard, PackageCheck, PoundSterling, Truck } from "lucide-react";

export const metadata = { title: "Home" };

function Spark({ days }: { days: { day: string; retail: number; trade: number }[] }) {
  const vals = days.map((d) => d.retail + d.trade), max = Math.max(1, ...vals);
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * 300, 88 - (v / max) * 76] as const);
  // smooth curve through the points
  const line = pts.map(([x, y], i) => {
    if (!i) return `M${x.toFixed(1)},${y.toFixed(1)}`;
    const [px, py] = pts[i - 1]; const cx = (px + x) / 2;
    return `C${cx.toFixed(1)},${py.toFixed(1)} ${cx.toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const [lx, ly] = pts.at(-1)!;
  return (
    <svg viewBox="0 0 300 96" className="mt-4 h-32 w-full overflow-visible" role="img" aria-label={`Sales over ${days.length} days`}>
      <defs>
        <linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#05b1c5" stopOpacity=".35" /><stop offset="1" stopColor="#05b1c5" stopOpacity="0" /></linearGradient>
        <linearGradient id="sl" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#5cb0ff" /><stop offset=".7" stopColor="#3ad1e0" /><stop offset="1" stopColor="#ffb400" /></linearGradient>
        <filter id="glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      {[24, 48, 72].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="rgba(255,255,255,.06)" strokeDasharray="2 4" />)}
      <path className="hq-fade" d={`${line} L300,96 L0,96 Z`} fill="url(#sg)" />
      <path className="hq-draw" pathLength={1} d={line} fill="none" stroke="url(#sl)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" filter="url(#glow)" />
      <circle className="hq-ping" cx={lx} cy={ly} r="5" fill="none" stroke="#ffb400" strokeWidth="2" />
      <circle className="hq-fade" cx={lx} cy={ly} r="5" fill="#ffb400" stroke="#020c18" strokeWidth="2" />
    </svg>
  );
}

export default async function HqHome() {
  const { staff } = await requireStaff("/hq");
  const sb = supabaseAdmin();
  const [days, rows, owed, { data: orders }, { count: pendingTrade }] = await Promise.all([
    salesByDay(14), stockRows(), receivables(),
    sb.from("orders").select("id, number, channel, status, name, total_pence, created_at, account:trade_accounts(company_name)").in("status", OPEN.filter((s) => s !== "pending_payment")).order("created_at").limit(5),
    sb.from("trade_accounts").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  const t = stockTotals(rows);
  const today = days.at(-1)!, yday = days.at(-2)!;
  const todayTotal = today.retail + today.trade, ydayTotal = yday.retail + yday.trade;
  const week = days.slice(-7).reduce((n, d) => n + d.retail + d.trade, 0);
  const fortnight = days.reduce((n, d) => n + d.retail + d.trade, 0);
  const hour = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/London" }));
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = (staff.full_name ?? "").split(" ")[0];
  const pipeline = (orders ?? []).reduce((n, o) => n + o.total_pence, 0);
  return (
    <>
      <HqHeader title={`${greet}${first && first !== "Seasprite" ? `, ${first}` : ""}`} sub={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" }) + " · Rustington"}>
        <Link href="/admin" className="grid size-11 place-items-center rounded-full bg-white/[.07] ring-1 ring-white/10 backdrop-blur active:scale-95" aria-label="Open full admin"><LayoutDashboard className="size-5" aria-hidden /></Link>
      </HqHeader>
      <main className="hq-main relative px-4">
        <Link href="/hq/stock" className="hq-hero hq-tap block p-5">
          <div className="flex items-center justify-between"><p className="text-[10.5px] font-bold tracking-[.14em] text-white/70 uppercase">Stock value · trade price</p><span className="flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur"><span className="dot-live size-1.5 rounded-full bg-[#3ee08f]" />Live</span></div>
          <p className="display mt-3 text-[3.4rem] leading-none"><Count value={t.value} money /></p>
          <div className="mt-4 flex items-center justify-between text-sm text-white/75"><span><Count value={t.units} /> units</span><span>{gbp(t.rrpExVat)} at RRP ex VAT</span></div>
        </Link>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Card href="/hq/money"><span className="grid size-9 place-items-center rounded-xl bg-[#3ee08f]/15 text-[#3ee08f]"><PoundSterling className="size-[18px]" aria-hidden /></span><p className="display mt-3 text-[1.9rem] leading-none"><Count value={todayTotal} money /></p><p className="mt-1.5 text-xs text-white/55">Sales today · yesterday {gbp(ydayTotal)}</p></Card>
          <Card href="/hq/orders"><span className="grid size-9 place-items-center rounded-xl bg-[#05b1c5]/15 text-[#3ad1e0]"><PackageCheck className="size-[18px]" aria-hidden /></span><p className="display mt-3 text-[1.9rem] leading-none"><Count value={orders?.length ?? 0} suffix=" orders" /></p><p className="mt-1.5 text-xs text-white/55">To do · {gbp(pipeline)} to ship</p></Card>
          <Card href="/hq/stock?f=due"><span className="grid size-9 place-items-center rounded-xl bg-[#5cb0ff]/15 text-[#5cb0ff]"><Truck className="size-[18px]" aria-hidden /></span><p className="display mt-3 text-[1.9rem] leading-none"><Count value={t.due} suffix=" units" /></p><p className="mt-1.5 text-xs text-white/55">Due in from suppliers</p></Card>
          <Card href="/hq/stock?f=low"><span className="grid size-9 place-items-center rounded-xl bg-coral/15 text-coral"><AlertTriangle className="size-[18px]" aria-hidden /></span><p className="display mt-3 text-[1.9rem] leading-none text-coral"><Count value={t.low} suffix=" lines" /></p><p className="mt-1.5 text-xs text-white/55">Low stock · {t.out} out, none due</p></Card>
        </div>

        <Section title="Last 14 days" href="/hq/money" link="Money">
          <Card>
            <div className="flex items-end justify-between"><div><K>This week</K><p className="display mt-1 text-3xl"><Count value={week} money /></p></div><div className="text-right"><K>14 days</K><p className="tnum mt-1 text-sm font-bold">{gbp(fortnight)}</p></div></div>
            <Spark days={days} />
          </Card>
        </Section>

        <Section title="Needs action" href="/hq/orders">
          <Card className="overflow-hidden p-0!">
            {(orders ?? []).length ? <ul className="hq-list divide-y divide-white/[.06]">{orders!.map((o) => {
              const acct = o.account as unknown as { company_name: string } | null;
              return (
                <li key={o.id}><Link href={`/hq/orders/${o.id}`} className="flex min-h-16 items-center gap-3 px-4 py-3 transition active:bg-white/5">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-2xl text-[10px] font-extrabold tracking-wider ${o.channel === "trade" ? "bg-sun/15 text-sun" : "bg-[#05b1c5]/15 text-[#3ad1e0]"}`}>{o.channel === "trade" ? "TRD" : "SHOP"}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{acct?.company_name ?? o.name}</span><span className="text-xs text-white/50">#{o.number} · {o.channel === "trade" ? "Trade" : "Shop"}</span></span>
                  <span className="text-right"><span className="tnum block font-bold">{gbp(o.total_pence, 2)}</span><OrderPill status={o.status} label={o.status.replace("_", " ")} /></span>
                  <ChevronRight className="size-4 text-white/30" aria-hidden />
                </Link></li>
              );
            })}</ul> : <p className="p-6 text-center text-sm text-white/60">All caught up. Nothing waiting.</p>}
          </Card>
        </Section>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <Card href="/hq/money"><K>Owed to you</K><p className="display mt-2 text-2xl"><Count value={owed.outstanding_pence} money /></p><p className={`mt-1 text-xs ${owed.overdue_pence ? "font-semibold text-coral" : "text-white/55"}`}>{gbp(owed.overdue_pence)} overdue</p></Card>
          <Card href="/admin/trade?status=pending"><K>Trade applications</K><p className="display mt-2 text-2xl"><Count value={pendingTrade ?? 0} /></p><p className="mt-1 text-xs text-white/55">waiting to approve</p></Card>
        </div>
      </main>
    </>
  );
}
