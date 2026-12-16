import { supabaseAdmin } from "@/lib/supabase";
import { OrderPill } from "@/components/ui";
import { gbp, OPEN } from "@/lib/hq/data";
import { Avatar, Card, HqHeader, Segments } from "../ui";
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
                <Avatar name={acct?.company_name ?? o.name ?? "Customer"} />
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{acct?.company_name ?? o.name}</span><span className="text-xs text-ink/50">#{o.number} · <span className={o.channel === "trade" ? "font-bold text-sun-ink" : ""}>{o.channel === "trade" ? "Trade" : "Shop"}</span> · {new Date(o.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Europe/London" })}</span></span>
                <span className="text-right"><span className="tnum block font-bold">{gbp(o.total_pence, 2)}</span><OrderPill status={o.status} label={o.status.replace("_", " ")} /></span>
                <ChevronRight className="size-4 shrink-0 text-ink/30" aria-hidden />
              </Card>
            );
          })}
          {!data?.length && <Card className="py-8 text-center text-sm text-ink/50">{tab === "todo" ? "All caught up. Nothing waiting." : "No orders here."}</Card>}
        </div>
      </main>
    </>
  );
}
