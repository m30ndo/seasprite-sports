import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { requireStaff } from "@/lib/auth";
import { OrderPill } from "@/components/ui";
import { gbp, OPEN, salesByDay, stockRows, stockTotals } from "@/lib/hq/data";
import { receivables } from "@/lib/xero/sync";
import { Card, HqHeader, K, Section } from "./ui";
import { ChevronRight, LayoutDashboard } from "lucide-react";

export const metadata = { title: "Home" };

function Spark({ days }: { days: { day: string; retail: number; trade: number }[] }) {
  const vals = days.map((d) => d.retail + d.trade), max = Math.max(1, ...vals);
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * 300, 90 - (v / max) * 80] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 300 96" className="mt-3 h-28 w-full overflow-visible" role="img" aria-label={`Sales over ${days.length} days`}>
      <defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#004f9f" stopOpacity=".25" /><stop offset="1" stopColor="#004f9f" stopOpacity="0" /></linearGradient></defs>
      <path d={`${line} L300,96 L0,96 Z`} fill="url(#sg)" />
      <path d={line} fill="none" stroke="#004f9f" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={pts.at(-1)![0]} cy={pts.at(-1)![1]} r="4.5" fill="#fff" stroke="#004f9f" strokeWidth="2.5" />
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
        <Link href="/admin" className="grid size-11 place-items-center rounded-2xl bg-white/12" aria-label="Open full admin"><LayoutDashboard className="size-5" aria-hidden /></Link>
      </HqHeader>
      <main className="relative -mt-10 px-4">
        <Card href="/hq/stock">
          <div className="flex items-center justify-between"><K>Stock value · trade price</K><span className="flex items-center gap-1.5 rounded-full bg-kelp/12 px-2 py-0.5 text-[11px] font-bold text-kelp"><span className="dot-live size-1.5 rounded-full bg-kelp" />Live</span></div>
          <p className="display tnum mt-1 text-[2.6rem] leading-none">{gbp(t.value)}</p>
          <p className="mt-1.5 text-sm text-navy/70"><span className="tnum">{t.units.toLocaleString("en-GB")}</span> units · {gbp(t.rrpExVat)} at RRP ex VAT</p>
        </Card>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Card href="/hq/money"><K>Sales today</K><p className="display tnum mt-1 text-[1.9rem] leading-none">{gbp(todayTotal)}</p><p className="mt-1 text-xs text-navy/70">Yesterday {gbp(ydayTotal)}</p></Card>
          <Card href="/hq/orders"><K>To do</K><p className="display tnum mt-1 text-[1.9rem] leading-none">{orders?.length ?? 0} orders</p><p className="mt-1 text-xs text-navy/70">{gbp(pipeline)} to ship</p></Card>
          <Card href="/hq/stock?f=due"><K>Due in</K><p className="display tnum mt-1 text-[1.9rem] leading-none">{t.due} units</p><p className="mt-1 text-xs text-navy/70">On order from suppliers</p></Card>
          <Card href="/hq/stock?f=low"><K>Low stock</K><p className="display tnum mt-1 text-[1.9rem] leading-none text-coral">{t.low} lines</p><p className="mt-1 text-xs text-navy/70">{t.out} out, none due</p></Card>
        </div>

        <Section title="Last 14 days" href="/hq/money" link="Money">
          <Card>
            <div className="flex items-end justify-between"><div><K>This week</K><p className="display tnum text-2xl">{gbp(week)}</p></div><p className="text-right text-xs text-navy/70">14 days<br /><b className="tnum text-sm text-navy">{gbp(fortnight)}</b></p></div>
            <Spark days={days} />
          </Card>
        </Section>

        <Section title="Needs action" href="/hq/orders">
          <Card className="p-0!">
            {(orders ?? []).length ? <ul className="divide-y divide-mist">{orders!.map((o) => {
              const acct = o.account as unknown as { company_name: string } | null;
              return (
                <li key={o.id}><Link href={`/hq/orders/${o.id}`} className="flex min-h-16 items-center gap-3 px-4 py-3 active:bg-foam">
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{acct?.company_name ?? o.name}</span><span className="text-xs text-navy/70">#{o.number} · {o.channel === "trade" ? "Trade" : "Shop"}</span></span>
                  <span className="text-right"><span className="tnum block font-bold">{gbp(o.total_pence, 2)}</span><OrderPill status={o.status} label={o.status.replace("_", " ")} /></span>
                  <ChevronRight className="size-4 text-navy/40" aria-hidden />
                </Link></li>
              );
            })}</ul> : <p className="p-5 text-center text-sm text-navy/70">All caught up. Nothing waiting.</p>}
          </Card>
        </Section>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <Card href="/hq/money"><K>Owed to you</K><p className="display tnum mt-1 text-2xl">{gbp(owed.outstanding_pence)}</p><p className={`mt-0.5 text-xs ${owed.overdue_pence ? "font-semibold text-coral" : "text-navy/70"}`}>{gbp(owed.overdue_pence)} overdue</p></Card>
          <Card href="/admin/trade?status=pending"><K>Trade applications</K><p className="display tnum mt-1 text-2xl">{pendingTrade ?? 0}</p><p className="mt-0.5 text-xs text-navy/70">waiting to approve</p></Card>
        </div>
      </main>
    </>
  );
}
