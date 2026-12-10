import { supabaseAdmin } from "@/lib/supabase";
import { date, money } from "@/lib/format";
import { PageTitle } from "@/components/ui";

export default async function Customers() {
  const { data: orders } = await supabaseAdmin().from("orders").select("email, name, phone, total_pence, created_at, status").eq("channel", "retail").neq("status", "pending_payment").order("created_at");
  const map = new Map<string, { email: string; name: string | null; phone: string | null; orders: number; spend: number; first: string; last: string }>();
  for (const o of orders ?? []) {
    const c = map.get(o.email) ?? { email: o.email, name: o.name, phone: o.phone, orders: 0, spend: 0, first: o.created_at, last: o.created_at };
    c.orders++; c.spend += o.status === "refunded" || o.status === "cancelled" ? 0 : o.total_pence; c.last = o.created_at; c.name = o.name ?? c.name;
    map.set(o.email, c);
  }
  const list = [...map.values()].sort((a, b) => b.spend - a.spend);
  return (
    <>
      <PageTitle eyebrow="Shop customers, from paid orders" title="Customers" />
      <div className="card overflow-x-auto bg-white">
        <table className="table">
          <thead><tr><th>Customer</th><th>Phone</th><th className="text-right">Orders</th><th className="text-right">Spend</th><th>First order</th><th>Last order</th></tr></thead>
          <tbody>{list.map((c) => <tr key={c.email}><td>{c.name}<br /><span className="text-xs text-navy/50">{c.email}</span></td><td>{c.phone}</td><td className="tnum text-right">{c.orders}</td><td className="tnum text-right">{money(c.spend)}</td><td>{date(c.first)}</td><td>{date(c.last)}</td></tr>)}</tbody>
        </table>
        {!list.length && <p className="py-10 text-center text-navy/50">No paid shop orders yet.</p>}
      </div>
    </>
  );
}
