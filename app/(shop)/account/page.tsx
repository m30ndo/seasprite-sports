import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser, tradeAccountFor } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase";
import { date, money } from "@/lib/format";
import { PageTitle, Empty } from "@/components/ui";
import { signOut } from "@/app/auth/actions";

export const metadata = { title: "Your account" };
export const dynamic = "force-dynamic";

export default async function Account() {
  const user = await currentUser();
  if (!user) redirect("/signin?next=/account");
  const sb = await supabaseServer();
  const [{ data: orders }, trade] = await Promise.all([
    sb.from("orders").select("id, number, status, total_pence, created_at").eq("channel", "retail").order("created_at", { ascending: false }),
    tradeAccountFor(user.id),
  ]);
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <PageTitle eyebrow={user.email} title="Your account">
        <form action={signOut}><button className="btn btn-ghost btn-sm">Sign out</button></form>
      </PageTitle>
      {trade && <Link href="/trade" className="card mb-8 block bg-foam p-5 font-semibold text-ocean">Go to the trade portal for {trade.company_name} →</Link>}
      <h2 className="mb-4 text-lg font-bold">Your orders</h2>
      {orders?.length ? (
        <table className="table card">
          <thead><tr><th>Order</th><th>Date</th><th>Status</th><th className="text-right">Total</th></tr></thead>
          <tbody>{orders.map((o) => (
            <tr key={o.id}><td>#{o.number}</td><td>{date(o.created_at)}</td><td className="capitalize">{o.status.replace("_", " ")}</td><td className="tnum text-right">{money(o.total_pence)}</td></tr>
          ))}</tbody>
        </table>
      ) : <Empty>No orders yet.</Empty>}
    </div>
  );
}
