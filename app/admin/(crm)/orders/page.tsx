import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { dateTime, money } from "@/lib/format";
import { OrderPill } from "@/components/ui";
import { AdminTitle, Avatar, EmptyRow, SearchField, Segmented, TableCard, Toolbar } from "@/components/admin-ui";
import { Receipt } from "lucide-react";

type Search = { channel?: string; state?: string; q?: string };
const OPEN = ["pending_payment", "paid", "submitted", "confirmed", "picking"];
const label = (s: string) => s.replace("_", " ").replace(/^./, (c) => c.toUpperCase());

export default async function Orders({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const { data } = await supabaseAdmin().from("orders").select("id, number, channel, status, name, email, customer_ref, total_pence, created_at, account:trade_accounts(company_name)").order("created_at", { ascending: false }).limit(500);
  const all = data ?? [];
  let rows = sp.channel ? all.filter((o) => o.channel === sp.channel) : all;
  const counts = { open: rows.filter((o) => OPEN.includes(o.status)).length, shipped: rows.filter((o) => o.status === "shipped").length, done: rows.filter((o) => ["completed", "cancelled", "refunded"].includes(o.status)).length };
  if (sp.state === "open") rows = rows.filter((o) => OPEN.includes(o.status));
  if (sp.state === "shipped") rows = rows.filter((o) => o.status === "shipped");
  if (sp.state === "done") rows = rows.filter((o) => ["completed", "cancelled", "refunded"].includes(o.status));
  if (sp.q) { const q = sp.q.toLowerCase().replace(/^#/, ""); rows = rows.filter((o) => `${o.number} ${o.name} ${o.email} ${o.customer_ref ?? ""}`.toLowerCase().includes(q)); }
  const qs = (patch: Partial<Search>) => "?" + new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]).toString();
  const value = rows.filter((o) => !["cancelled", "refunded", "pending_payment"].includes(o.status)).reduce((n, o) => n + o.total_pence, 0);

  return (
    <>
      <AdminTitle title="Orders" icon={<Receipt className="size-6" aria-hidden />} sub={<>{rows.length} orders shown · <span className="tnum">{money(value)}</span> taken</>}>
        <Segmented label="Channel" options={[["", "All"], ["retail", "Shop"], ["trade", "Trade"]].map(([c, l]) => ({ href: qs({ channel: c || undefined }), label: l, on: (sp.channel ?? "") === c, count: c ? all.filter((o) => o.channel === c).length : all.length }))} />
      </AdminTitle>
      <Toolbar>
        <SearchField value={sp.q} placeholder="Order number, name or ref" hidden={{ channel: sp.channel, state: sp.state }} />
        <Segmented label="Status" options={[
          { href: qs({ state: undefined }), label: "Everything", on: !sp.state },
          { href: qs({ state: "open" }), label: "To do", on: sp.state === "open", count: counts.open },
          { href: qs({ state: "shipped" }), label: "Shipped", on: sp.state === "shipped", count: counts.shipped },
          { href: qs({ state: "done" }), label: "Closed", on: sp.state === "done", count: counts.done },
        ]} />
      </Toolbar>
      <TableCard empty={!rows.length && <EmptyRow icon={<Receipt className="size-6" aria-hidden />} title="No orders here yet" text="Shop and trade orders appear here as soon as they're placed." />}>
        <table className="table">
          <thead><tr><th>Order</th><th>Customer</th><th>Channel</th><th>Their ref</th><th>Status</th><th className="text-right">Total</th></tr></thead>
          <tbody>{rows.map((o) => {
            const acct = o.account as unknown as { company_name: string } | null;
            return (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`} className="font-bold text-ocean hover:underline">#{o.number}</Link><span className="block text-xs whitespace-nowrap text-navy/70">{dateTime(o.created_at)}</span></td>
                <td><span className="flex items-center gap-3"><Avatar name={acct?.company_name ?? o.name} tone={o.channel === "trade" ? "navy" : "ocean"} /><span className="min-w-0"><span className="block font-semibold">{acct?.company_name ?? o.name}</span><span className="block truncate text-xs text-navy/70">{acct && o.name !== acct.company_name ? o.name : o.email}</span></span></span></td>
                <td><span className={`pill ${o.channel === "trade" ? "bg-navy text-white" : "bg-ocean/10 text-ocean"}`}>{o.channel === "trade" ? "Trade" : "Shop"}</span></td>
                <td className="text-sm">{o.customer_ref}</td>
                <td><OrderPill status={o.status} label={label(o.status)} /></td>
                <td className="tnum text-right font-semibold">{money(o.total_pence)}</td>
              </tr>
            );
          })}</tbody>
        </table>
      </TableCard>
    </>
  );
}
