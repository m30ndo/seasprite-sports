import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { dateTime, money } from "@/lib/format";
import { PageTitle } from "@/components/ui";

export default async function Orders({ searchParams }: { searchParams: Promise<{ channel?: string }> }) {
  const { channel } = await searchParams;
  let q = supabaseAdmin().from("orders").select("id, number, channel, status, name, email, customer_ref, total_pence, created_at").order("created_at", { ascending: false }).limit(200);
  if (channel) q = q.eq("channel", channel);
  const { data } = await q;
  return (
    <>
      <PageTitle title="Orders">
        <div className="flex gap-2">{[["", "All"], ["retail", "Shop"], ["trade", "Trade"]].map(([c, l]) => <Link key={c} href={c ? `?channel=${c}` : "?"} className={`btn btn-sm ${(channel ?? "") === c ? "btn-primary" : "btn-ghost bg-white"}`}>{l}</Link>)}</div>
      </PageTitle>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Order</th><th>Placed</th><th>Customer</th><th>Channel</th><th>Ref</th><th>Status</th><th className="text-right">Total</th></tr></thead>
          <tbody>{(data ?? []).map((o) => (
            <tr key={o.id}>
              <td><Link href={`/admin/orders/${o.id}`} className="font-semibold text-ocean">#{o.number}</Link></td><td className="whitespace-nowrap">{dateTime(o.created_at)}</td>
              <td>{o.name}<br /><span className="text-xs text-navy/50">{o.email}</span></td><td className="capitalize">{o.channel}</td><td>{o.customer_ref}</td>
              <td className="capitalize">{o.status.replace("_", " ")}</td><td className="tnum text-right">{money(o.total_pence)}</td>
            </tr>
          ))}</tbody>
        </table>
        {!data?.length && <p className="py-10 text-center text-navy/50">No orders yet.</p>}
      </div>
    </>
  );
}
