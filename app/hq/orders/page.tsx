import { supabaseAdmin } from "@/lib/supabase";
import { OrderPill } from "@/components/ui";
import { gbp, OPEN } from "@/lib/hq/data";
import { Card, HqHeader, Segments } from "../ui";
import { ChevronRight } from "lucide-react";

export const metadata = { title: "Orders" };
const TABS = [["todo", "To do"], ["shipped", "Shipped"], ["all", "All"]] as const;

export default async function HqOrders({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const tab = (await searchParams).t ?? "todo";
  let q = supabaseAdmin().from("orders").select("id, number, channel, status, name, total_pence, created_at, account:trade_accounts(company_name)").order("created_at", { ascending: tab === "todo" }).limit(100);
  if (tab === "todo") q = q.in("status", OPEN);
  if (tab === "shipped") q = q.eq("status", "shipped");
  const { data } = await q;
  const total = (data ?? []).reduce((n, o) => n + o.total_pence, 0);
  return (
    <>
      <HqHeader title="Orders" sub={tab === "todo" ? `${data?.length ?? 0} to pick, pack or confirm · ${gbp(total)}` : `${data?.length ?? 0} orders`} />
      <main className="relative px-4">
        <div className="hq-in [--d:2]"><Segments label="Order filter" items={TABS.map(([t, l]) => ({ href: `?t=${t}`, label: l, on: tab === t }))} /></div>
        <div className="hq-list mt-3 space-y-2.5">
          {(data ?? []).map((o) => {
            const acct = o.account as unknown as { company_name: string } | null;
            return (
              <Card key={o.id} href={`/hq/orders/${o.id}`} className="flex items-center gap-3">
                <span className={`grid size-11 shrink-0 place-items-center rounded-2xl text-[10px] font-extrabold tracking-wider ${o.channel === "trade" ? "bg-sun/15 text-sun" : "bg-[#05b1c5]/15 text-[#3ad1e0]"}`}>{o.channel === "trade" ? "TRD" : "SHOP"}</span>
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{acct?.company_name ?? o.name}</span><span className="text-xs text-white/50">#{o.number} · {new Date(o.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Europe/London" })}</span></span>
                <span className="text-right"><span className="tnum block font-bold">{gbp(o.total_pence, 2)}</span><OrderPill status={o.status} label={o.status.replace("_", " ")} /></span>
                <ChevronRight className="size-4 shrink-0 text-white/30" aria-hidden />
              </Card>
            );
          })}
          {!data?.length && <Card className="py-8 text-center text-sm text-white/50">{tab === "todo" ? "All caught up. Nothing waiting." : "No orders here."}</Card>}
        </div>
      </main>
    </>
  );
}
