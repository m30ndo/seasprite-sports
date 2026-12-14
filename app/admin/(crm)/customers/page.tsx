import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { date, money } from "@/lib/format";
import { Stat } from "@/components/ui";
import { AdminTitle, Avatar, EmptyRow, SearchField, TableCard, Toolbar } from "@/components/admin-ui";
import { PoundSterling, Repeat, Users } from "lucide-react";

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const { data: orders } = await supabaseAdmin().from("orders").select("email, name, phone, total_pence, created_at, status").eq("channel", "retail").neq("status", "pending_payment").order("created_at");
  const map = new Map<string, { email: string; name: string | null; phone: string | null; orders: number; spend: number; first: string; last: string }>();
  for (const o of orders ?? []) {
    const c = map.get(o.email) ?? { email: o.email, name: o.name, phone: o.phone, orders: 0, spend: 0, first: o.created_at, last: o.created_at };
    c.orders++; c.spend += o.status === "refunded" || o.status === "cancelled" ? 0 : o.total_pence; c.last = o.created_at; c.name = o.name ?? c.name;
    map.set(o.email, c);
  }
  const everyone = [...map.values()].sort((a, b) => b.spend - a.spend);
  const list = q ? everyone.filter((c) => `${c.name} ${c.email} ${c.phone ?? ""}`.toLowerCase().includes(q.toLowerCase())) : everyone;
  const spend = everyone.reduce((n, c) => n + c.spend, 0);
  const repeat = everyone.filter((c) => c.orders > 1).length;
  const top = everyone[0]?.spend || 1;

  return (
    <>
      <AdminTitle title="Customers" icon={<Users className="size-6" aria-hidden />} sub="Shop customers, built from paid orders. Trade clients live under Trade accounts." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat tone="dark" label="Customers" value={everyone.length} icon={<Users className="size-5" aria-hidden />} />
        <Stat label="Total spend" value={money(spend)} icon={<PoundSterling className="size-5" aria-hidden />} hint={everyone.length ? `${money(Math.round(spend / everyone.length))} average` : undefined} />
        <Stat label="Came back" value={repeat} icon={<Repeat className="size-5" aria-hidden />} hint={everyone.length ? `${Math.round((repeat / everyone.length) * 100)}% ordered more than once` : undefined} />
      </div>
      <Toolbar><SearchField value={q} placeholder="Name, email or phone" /></Toolbar>
      <TableCard empty={!list.length && <EmptyRow icon={<Users className="size-6" aria-hidden />} title={q ? "Nobody matches" : "No paid shop orders yet"} text={q ? undefined : "Customers appear here after their first paid order."} />}>
        <table className="table">
          <thead><tr><th>Customer</th><th>Phone</th><th className="text-right">Orders</th><th>Spend</th><th>First order</th><th>Last order</th></tr></thead>
          <tbody>{list.map((c) => (
            <tr key={c.email}>
              <td><span className="flex items-center gap-3"><Avatar name={c.name ?? c.email} /><span className="min-w-0"><span className="block font-semibold">{c.name}</span><a href={`mailto:${c.email}`} className="block truncate text-xs text-navy/70 hover:text-ocean">{c.email}</a></span></span></td>
              <td className="text-sm">{c.phone && <a href={`tel:${c.phone}`} className="hover:text-ocean">{c.phone}</a>}</td>
              <td className="tnum text-right">{c.orders}{c.orders > 1 && <span className="pill ml-2 bg-kelp/15 text-kelp">Repeat</span>}</td>
              <td className="min-w-40"><span className="flex items-center gap-3"><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-foam"><span className="block h-full rounded-full bg-ocean" style={{ width: `${(c.spend / top) * 100}%` }} /></span><span className="tnum w-20 text-right font-semibold">{money(c.spend)}</span></span></td>
              <td className="text-sm">{date(c.first)}</td>
              <td className="text-sm">{date(c.last)}</td>
            </tr>
          ))}</tbody>
        </table>
      </TableCard>
      <p className="mt-4 text-sm text-navy/70">Looking for a business? <Link href="/admin/trade" className="font-semibold text-ocean hover:underline">Trade accounts</Link></p>
    </>
  );
}
