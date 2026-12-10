import Link from "next/link";
import { currentUser, tradeAccountFor } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { tradeCatalog } from "@/lib/trade";
import { date, money } from "@/lib/format";
import { PageTitle } from "@/components/ui";
import { AuthForm } from "@/components/auth-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Trade portal" };

export default async function TradeHome() {
  const user = await currentUser();
  if (!user) return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2">
      <div>
        <p className="eyebrow text-ocean">Seasprite trade</p>
        <h1 className="display mt-2 text-5xl">Live stock. Your prices. Order any time.</h1>
        <ul className="mt-6 space-y-3 text-navy/80">
          <li>✓ Your trade or dealer price on every line, ex VAT</li>
          <li>✓ Live UK warehouse stock and what&rsquo;s due in, by size and colour</li>
          <li>✓ Quick-order straight from the price list, with your own PO numbers</li>
          <li>✓ Stock API and webhooks to show our availability on your own website</li>
        </ul>
        <Link href="/trade/apply" className="btn btn-primary mt-8">Apply for a trade account</Link>
      </div>
      <AuthForm next="/trade" title="Trade sign in" />
    </div>
  );
  const account = await tradeAccountFor(user.id);
  if (!account) return (
    <div className="mx-auto max-w-2xl px-5 py-20 text-center">
      <h1 className="display text-4xl">No trade account on this login</h1>
      <p className="mt-4 text-navy/70">Signed in as {user.email}. Apply below and we&rsquo;ll get back to you within a working day.</p>
      <Link href="/trade/apply" className="btn btn-primary mt-8">Apply for trade</Link>
    </div>
  );
  if (account.status !== "approved") return (
    <div className="mx-auto max-w-2xl px-5 py-20 text-center">
      <p className="eyebrow text-ocean">{account.company_name}</p>
      <h1 className="display mt-2 text-4xl">{account.status === "pending" ? "Application received" : "Account on hold"}</h1>
      <p className="mt-4 text-navy/70">{account.status === "pending" ? "Thanks for applying. We'll check your details and email you once your account is open." : "Please call 01903 778828 to talk to us about your account."}</p>
    </div>
  );
  const [catalog, { data: orders }] = await Promise.all([
    tradeCatalog(account),
    supabaseAdmin().from("orders").select("id, number, status, total_pence, created_at, customer_ref").eq("account_id", account.id).order("created_at", { ascending: false }).limit(5),
  ]);
  const inStock = catalog.filter((r) => r.status === "in_stock" || r.status === "low_stock").length;
  const due = catalog.filter((r) => r.due_qty > 0).length;
  const brands = [...new Set(catalog.map((r) => r.brand))];
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle eyebrow="Trade portal" title={account.company_name}>
        <div className="flex gap-2"><Link href="/trade/catalog" className="btn btn-primary">Price list & order</Link><Link href="/trade/api" className="btn btn-ghost">API & feeds</Link></div>
      </PageTitle>
      <div className="grid gap-4 md:grid-cols-4">
        {[["Lines in your catalogue", catalog.length], ["In stock now", inStock], ["With stock due in", due], ["Your price tier", account.price_tier === "dealer" ? "Dealer" : "Standard trade"]].map(([k, v]) => (
          <div key={k} className="card p-5"><p className="text-sm text-navy/60">{k}</p><p className="tnum mt-1 text-3xl font-bold">{v}</p></div>
        ))}
      </div>
      <p className="mt-4 text-sm text-navy/60">Brands: {brands.join(", ")}{Number(account.extra_discount_pct) > 0 && ` · Extra ${account.extra_discount_pct}% off applied to your prices`} · Terms: {account.payment_terms === "net30" ? "30 days" : account.payment_terms === "card" ? "card" : "pro forma"}</p>
      <div className="mt-10 flex items-end justify-between"><h2 className="text-lg font-bold">Recent orders</h2><Link href="/trade/orders" className="text-sm font-semibold text-ocean">All orders →</Link></div>
      <table className="table card mt-3">
        <thead><tr><th>Order</th><th>Your ref</th><th>Date</th><th>Status</th><th className="text-right">Total inc VAT</th></tr></thead>
        <tbody>{orders?.length ? orders.map((o) => (
          <tr key={o.id}><td>#{o.number}</td><td>{o.customer_ref ?? "–"}</td><td>{date(o.created_at)}</td><td className="capitalize">{o.status}</td><td className="tnum text-right">{money(o.total_pence)}</td></tr>
        )) : <tr><td colSpan={5} className="py-8 text-center text-navy/50">No orders yet.</td></tr>}</tbody>
      </table>
    </div>
  );
}
