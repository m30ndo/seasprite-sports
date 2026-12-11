import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { dateTime, money } from "@/lib/format";
import { PageTitle } from "@/components/ui";
import { setOrderStatus } from "@/app/admin/actions";
import { isMock } from "@/lib/xero/config";
import { xeroInvoiceUrl } from "@/lib/xero/sync";

const NEXT: Record<string, Record<string, string[]>> = {
  retail: { pending_payment: ["paid", "cancelled"], paid: ["picking", "shipped", "refunded"], picking: ["shipped"], shipped: ["completed", "refunded"], completed: ["refunded"] },
  trade: { submitted: ["confirmed", "cancelled"], confirmed: ["picking", "shipped", "cancelled"], picking: ["shipped"], shipped: ["completed"] },
};
const LABEL: Record<string, string> = { paid: "Mark paid (takes stock)", confirmed: "Confirm (takes stock)", picking: "Picking", shipped: "Shipped", completed: "Completed", cancelled: "Cancel (returns stock)", refunded: "Refunded (returns stock)" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = supabaseAdmin();
  const { data: o } = await sb.from("orders").select("*, order_lines(*), account:trade_accounts(id, company_name)").eq("id", id).maybeSingle();
  if (!o) notFound();
  const [{ data: log }, { data: xl }, { data: xq }] = await Promise.all([
    sb.from("activities").select("body, created_at").eq("order_id", id).order("created_at"),
    sb.from("xero_links").select("entity, xero_id, xero_number, xero_status, amount_due_pence").eq("local_id", id),
    sb.from("xero_queue").select("status, note, last_error").eq("kind", "invoice").eq("local_id", id).order("updated_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const inv = xl?.find((l) => l.entity === "invoice");
  const credit = xl?.find((l) => l.entity === "credit_note");
  const addr = o.shipping_address as Record<string, string | null>;
  const acct = o.account as { id: string; company_name: string } | null;
  return (
    <>
      <PageTitle eyebrow={`${o.channel === "trade" ? "Trade" : "Shop"} order · ${dateTime(o.created_at)}`} title={`Order #${o.number}`}>
        <span className="pill bg-ocean/10 px-4! py-1.5! text-sm capitalize text-ocean">{o.status.replace("_", " ")}</span>
        <Link href="/admin/xero" className={`pill px-4! py-1.5! text-sm ${xq?.status === "error" ? "bg-coral/10 text-coral" : inv ? "bg-kelp/15 text-kelp" : "bg-navy/5 text-navy/60"}`}
          title={xq?.last_error ?? xq?.note ?? undefined}>
          {xq?.status === "error" ? "Xero: problem" : inv ? `Xero ${inv.xero_number} · ${inv.xero_status === "PAID" ? "paid" : inv.xero_status === "VOIDED" ? "voided" : `${money(inv.amount_due_pence)} due`}${credit ? ` · credit note ${credit.xero_number}` : ""}` : xq?.status === "pending" ? "Xero: waiting" : "Not in Xero yet"}
        </Link>
        {inv && !isMock() && <a href={xeroInvoiceUrl(inv.xero_id)} target="_blank" rel="noreferrer" className="text-sm font-semibold text-ocean">Open in Xero ↗</a>}
      </PageTitle>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <section className="card bg-white p-6">
          <table className="table">
            <thead><tr><th>SKU</th><th>Item</th><th className="text-right">Qty</th><th className="text-right">Unit</th><th className="text-right">Line</th></tr></thead>
            <tbody>{o.order_lines.map((l: { id: number; sku: string; name: string; qty: number; unit_pence: number; line_pence: number }) => (
              <tr key={l.id}><td className="text-xs">{l.sku}</td><td>{l.name}</td><td className="tnum text-right">{l.qty}</td><td className="tnum text-right">{money(l.unit_pence)}</td><td className="tnum text-right">{money(l.line_pence)}</td></tr>
            ))}</tbody>
          </table>
          <dl className="ml-auto mt-4 w-64 space-y-1 text-sm">
            <div className="flex justify-between"><dt>Subtotal {o.prices_include_vat ? "" : "ex VAT"}</dt><dd className="tnum">{money(o.subtotal_pence)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd className="tnum">{money(o.shipping_pence)}</dd></div>
            <div className="flex justify-between"><dt>VAT {o.prices_include_vat ? "(included)" : ""}</dt><dd className="tnum">{money(o.vat_pence)}</dd></div>
            <div className="flex justify-between font-bold"><dt>Total</dt><dd className="tnum">{money(o.total_pence)}</dd></div>
          </dl>
          {o.notes && <p className="mt-4 rounded-lg bg-foam p-3 text-sm"><strong>Customer note:</strong> {o.notes}</p>}
        </section>
        <aside className="space-y-4">
          <div className="card bg-white p-5 text-sm">
            <p className="font-bold">{o.name}</p>
            {acct && <Link href={`/admin/trade/${acct.id}`} className="text-ocean">{acct.company_name} →</Link>}
            <p>{o.email}</p><p>{o.phone}</p>
            {o.customer_ref && <p className="mt-2">PO / ref: <strong>{o.customer_ref}</strong></p>}
            <p className="mt-2 text-navy/70">{[addr.line1, addr.line2, addr.city, addr.postcode].filter(Boolean).join(", ")}</p>
            {o.stripe_payment_intent && <p className="mt-2 text-xs text-navy/50">Stripe {o.stripe_payment_intent}</p>}
            <p className="mt-2 text-xs text-navy/50">{o.stock_applied ? "Stock has been taken for this order." : "Stock not yet taken."}</p>
          </div>
          {(NEXT[o.channel][o.status] ?? []).length > 0 && (
            <div className="card space-y-2 bg-white p-5">
              <p className="font-bold">Move to</p>
              {NEXT[o.channel][o.status].map((to) => (
                <form key={to} action={setOrderStatus.bind(null, o.id)}><input type="hidden" name="to" value={to} /><button className={`btn btn-sm w-full ${to === "cancelled" || to === "refunded" ? "btn-ghost text-coral" : "btn-primary"}`}>{LABEL[to] ?? to}</button></form>
              ))}
            </div>
          )}
          <div className="card bg-white p-5 text-sm"><p className="font-bold">History</p><ul className="mt-2 space-y-1 text-navy/70">{log?.map((a, i) => <li key={i}>{dateTime(a.created_at)}: {a.body}</li>)}</ul></div>
        </aside>
      </div>
    </>
  );
}
