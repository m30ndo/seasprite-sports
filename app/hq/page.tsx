import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { requireSection } from "@/lib/auth";
import { OrderPill } from "@/components/ui";
import { gbp, OPEN, salesByDay, stockRows, stockTotals } from "@/lib/hq/data";
import { receivables } from "@/lib/xero/sync";
import { Avatar, Card, HqHeader, K, Section } from "./ui";
import { Count } from "./fx";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Boxes, BriefcaseBusiness, ChevronRight, LayoutDashboard, PackageCheck, PoundSterling, Receipt, Truck } from "lucide-react";

export const metadata = { title: "Home" };

/** 14-day sales curve: draws itself in, glows, and pulses on today. */
function Spark({ days }: { days: { day: string; retail: number; trade: number }[] }) {
  const vals = days.map((d) => d.retail + d.trade), max = Math.max(1, ...vals);
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * 300, 88 - (v / max) * 76] as const);
  const line = pts.map(([x, y], i) => {
    if (!i) return `M${x.toFixed(1)},${y.toFixed(1)}`;
    const [px, py] = pts[i - 1]!; const cx = (px + x) / 2;
    return `C${cx.toFixed(1)},${py.toFixed(1)} ${cx.toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const [lx, ly] = pts.at(-1)!;
  const label = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return (
    <>
      <svg viewBox="0 0 300 96" className="mt-4 h-32 w-full overflow-visible" role="img" aria-label={`Sales over ${days.length} days`}>
        <defs>
          <linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--color-accent)" stopOpacity=".35" /><stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" /></linearGradient>
          <linearGradient id="sl" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#5cb0ff" /><stop offset=".7" stopColor="var(--color-accent)" /><stop offset="1" stopColor="#ffb400" /></linearGradient>
          <filter id="glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        {[24, 48, 72].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="currentColor" strokeOpacity=".08" strokeDasharray="2 4" />)}
        <path className="hq-fade" d={`${line} L300,96 L0,96 Z`} fill="url(#sg)" />
        <path className="hq-draw" pathLength={1} d={line} fill="none" stroke="url(#sl)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" filter="url(#glow)" />
        <circle className="hq-ping" cx={lx} cy={ly} r="5" fill="none" stroke="#ffb400" strokeWidth="2" />
        <circle className="hq-fade" cx={lx} cy={ly} r="5" fill="#ffb400" stroke="var(--hq-bg)" strokeWidth="2" />
      </svg>
      <div className="mt-2 flex justify-between text-[11px] font-semibold text-ink/45"><span>{label(days[0]!.day)}</span><span>{label(days[Math.floor(days.length / 2)]!.day)}</span><span>Today</span></div>
    </>
  );
}

/** Rolling wave along the bottom of the stock card. */
function Swell() {
  const d = "M0 30 Q 50 10 100 30 T 200 30 T 300 30 T 400 30 T 500 30 T 600 30 T 700 30 T 800 30 V60 H0 Z";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-[1] h-16 overflow-hidden">
      <svg className="hq-swell absolute bottom-0 h-full w-[200%]" viewBox="0 0 800 60" preserveAspectRatio="none"><path d={d} fill="#3ad1e0" opacity=".16" /></svg>
      <svg className="hq-swell-2 absolute -bottom-2 h-full w-[200%]" viewBox="0 0 800 60" preserveAspectRatio="none"><path d={d} fill="#ffffff" opacity=".08" /></svg>
    </div>
  );
}

export default async function HqHome() {
  const { staff } = await requireSection("hq", "/hq");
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
  const lastWeek = days.slice(0, 7).reduce((n, d) => n + d.retail + d.trade, 0);
  const fortnight = days.reduce((n, d) => n + d.retail + d.trade, 0);
  const change = lastWeek ? Math.round(((week - lastWeek) / lastWeek) * 100) : null;
  const hour = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/London" }));
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = (staff.full_name ?? "").split(" ")[0];
  const name = first && first !== "Seasprite" ? first : "team";
  const pipeline = (orders ?? []).reduce((n, o) => n + o.total_pence, 0);
  const counted = rows.filter((r) => r.track_stock).length;
  const healthy = counted ? Math.round(((counted - t.low - t.out) / counted) * 100) : 100;
  const date = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" });

  const quick = [
    { href: "/hq/stock", label: "Count stock", Icon: Boxes },
    { href: "/hq/orders", label: "Orders", Icon: Receipt, badge: orders?.length ?? 0 },
    { href: "/admin/trade?status=pending", label: "Trade apps", Icon: BriefcaseBusiness, badge: pendingTrade ?? 0 },
    { href: "/admin", label: "Full admin", Icon: LayoutDashboard },
  ];

  return (
    <>
      <HqHeader kicker={`${greet} 👋`} title={name} sub={`${date} · Rustington`} />
      <main className="hq-main relative px-4">
        <Link href="/hq/stock" className="hq-hero hq-tap block p-5 pb-6">
          <div className="flex items-center justify-between"><p className="text-[10.5px] font-bold tracking-[.14em] text-white/75 uppercase">Stock value · trade price</p><span className="flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur"><span className="dot-live size-1.5 rounded-full bg-[#3ee08f]" />Live</span></div>
          <p className="display mt-3 text-[3.6rem] leading-none"><Count value={t.value} money /></p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-white/12 px-3 py-1.5 backdrop-blur"><Count value={t.units} /> units</span>
            <span className="rounded-full bg-white/12 px-3 py-1.5 backdrop-blur">{gbp(t.rrpExVat)} at RRP</span>
            <span className="rounded-full bg-white/12 px-3 py-1.5 backdrop-blur">{healthy}% healthy</span>
          </div>
          <Swell />
        </Link>

        <ul className="mt-4 grid grid-cols-4 gap-2">
          {quick.map(({ href, label, Icon, badge }) => (
            <li key={href}><Link href={href} className="group flex flex-col items-center gap-1.5 text-center text-[11px] font-bold text-ink/75 active:scale-95">
              <span className="hq-card relative grid size-14 place-items-center rounded-[20px] transition group-hover:-translate-y-0.5"><Icon className="size-[22px] text-accent" aria-hidden />
                {!!badge && <span className="tnum absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-[#ff5a4e] px-1 text-[10px] text-white ring-2 ring-[var(--hq-bg)]">{badge}</span>}</span>
              {label}
            </Link></li>
          ))}
        </ul>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Card href="/hq/money">
            <div className="flex items-center justify-between"><span className="grid size-9 place-items-center rounded-xl bg-[#3ee08f]/15 text-kelp"><PoundSterling className="size-[18px]" aria-hidden /></span>
              {ydayTotal > 0 && todayTotal > 0 && <span className={`flex items-center text-[11px] font-bold ${todayTotal >= ydayTotal ? "text-kelp" : "text-coral"}`}>{todayTotal >= ydayTotal ? <ArrowUpRight className="size-3.5" aria-hidden /> : <ArrowDownRight className="size-3.5" aria-hidden />}{Math.abs(Math.round(((todayTotal - ydayTotal) / ydayTotal) * 100))}%</span>}</div>
            <p className="display mt-3 text-[1.9rem] leading-none"><Count value={todayTotal} money /></p><p className="mt-1.5 text-xs text-ink/55">Sales today</p></Card>
          <Card href="/hq/orders"><span className="grid size-9 place-items-center rounded-xl bg-accent/15 text-accent"><PackageCheck className="size-[18px]" aria-hidden /></span><p className="display mt-3 text-[1.9rem] leading-none"><Count value={orders?.length ?? 0} /> <span className="text-lg">to do</span></p><p className="mt-1.5 text-xs text-ink/55">{gbp(pipeline)} to ship</p></Card>
          <Card href="/hq/stock?f=due"><span className="grid size-9 place-items-center rounded-xl bg-[#5cb0ff]/15 text-ocean"><Truck className="size-[18px]" aria-hidden /></span><p className="display mt-3 text-[1.9rem] leading-none"><Count value={t.due} /> <span className="text-lg">due</span></p><p className="mt-1.5 text-xs text-ink/55">Units on order</p></Card>
          <Card href="/hq/stock?f=low"><span className="grid size-9 place-items-center rounded-xl bg-coral/15 text-coral"><AlertTriangle className="size-[18px]" aria-hidden /></span><p className="display mt-3 text-[1.9rem] leading-none text-coral"><Count value={t.low} /> <span className="text-lg">low</span></p><p className="mt-1.5 text-xs text-ink/55">{t.out} out, none due</p></Card>
        </div>

        <Section title="Sales" href="/hq/money" link="Money">
          <Card>
            <div className="flex items-end justify-between">
              <div><K>This week</K><p className="display mt-1 text-[2.2rem] leading-none"><Count value={week} money /></p>
                {change !== null && <p className={`mt-1.5 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${change >= 0 ? "bg-kelp/15 text-kelp" : "bg-coral/15 text-coral"}`}>{change >= 0 ? <ArrowUpRight className="size-3.5" aria-hidden /> : <ArrowDownRight className="size-3.5" aria-hidden />}{Math.abs(change)}% on last week</p>}</div>
              <div className="text-right"><K>14 days</K><p className="tnum mt-1 text-sm font-bold">{gbp(fortnight)}</p></div>
            </div>
            <Spark days={days} />
          </Card>
        </Section>

        <Section title="Needs action" href="/hq/orders">
          <Card className="overflow-hidden p-1.5!">
            {(orders ?? []).length ? <ul className="hq-list">{orders!.map((o) => {
              const acct = o.account as unknown as { company_name: string } | null;
              const who = acct?.company_name ?? o.name ?? "Customer";
              return (
                <li key={o.id}><Link href={`/hq/orders/${o.id}`} className="flex min-h-16 items-center gap-3 rounded-[18px] px-2.5 py-2.5 transition active:bg-ink/5">
                  <Avatar name={who} />
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{who}</span><span className="text-xs text-ink/50">#{o.number} · <span className={o.channel === "trade" ? "font-bold text-sun-ink" : ""}>{o.channel === "trade" ? "Trade" : "Shop"}</span></span></span>
                  <span className="text-right"><span className="tnum block font-bold">{gbp(o.total_pence, 2)}</span><OrderPill status={o.status} label={o.status.replace("_", " ")} /></span>
                  <ChevronRight className="size-4 text-ink/30" aria-hidden />
                </Link></li>
              );
            })}</ul> : <p className="p-6 text-center text-sm text-ink/60">All caught up. Nothing waiting. 🌊</p>}
          </Card>
        </Section>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <Card href="/hq/money"><K>Owed to you</K><p className="display mt-2 text-2xl"><Count value={owed.outstanding_pence} money /></p><p className={`mt-1 text-xs ${owed.overdue_pence ? "font-semibold text-coral" : "text-ink/55"}`}>{gbp(owed.overdue_pence)} overdue</p></Card>
          <Card href="/admin/trade?status=pending"><K>Trade applications</K><p className="display mt-2 text-2xl"><Count value={pendingTrade ?? 0} /></p><p className="mt-1 text-xs text-ink/55">waiting to approve</p></Card>
        </div>
      </main>
    </>
  );
}
