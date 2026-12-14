import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { dateTime, money } from "@/lib/format";
import { OrderPill } from "@/components/ui";
import { AdminTitle, Avatar } from "@/components/admin-ui";
import { ArrowLeft, Building2, Check, Clock, ExternalLink, Mail, MapPin, Phone, Receipt } from "lucide-react";
import { setOrderStatus } from "@/app/admin/actions";
import { isMock } from "@/lib/xero/config";
import { xeroInvoiceUrl } from "@/lib/xero/sync";

const NEXT: Record<string, Record<string, string[]>> = {
  retail: { pending_payment: ["paid", "cancelled"], paid: ["picking", "shipped", "refunded"], picking: ["shipped"], shipped: ["completed", "refunded"], completed: ["refunded"] },
  trade: { submitted: ["confirmed", "cancelled"], confirmed: ["picking", "shipped", "cancelled"], picking: ["shipped"], shipped: ["completed"] },
};
const FLOW: Record<string, string[]> = { retail: ["pending_payment", "paid", "picking", "shipped", "completed"], trade: ["submitted", "confirmed", "picking", "shipped", "completed"] };
const STEP: Record<string, string> = { pending_payment: "Awaiting payment", paid: "Paid", submitted: "Submitted", confirmed: "Confirmed", picking: "Picking", shipped: "Shipped", completed: "Completed" };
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
  const flow = FLOW[o.channel] ?? FLOW.retail;
  const at = flow.indexOf(o.status);
  const closed = o.status === "cancelled" || o.status === "refunded";
  const xeroText = xq?.status === "error" ? "Xero: problem" : inv ? `Xero ${inv.xero_number} · ${inv.xero_status === "PAID" ? "paid" : inv.xero_status === "VOIDED" ? "voided" : `${money(inv.amount_due_pence)} due`}${credit ? ` · credit note ${credit.xero_number}` : ""}` : xq?.status === "pending" ? "Xero: waiting" : "Not in Xero yet";
  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy/70 hover:text-ocean"><ArrowLeft className="size-4" aria-hidden />All orders</Link>
      <AdminTitle title={`Order #${o.number}`} icon={<Receipt className="size-6" aria-hidden />} sub={`${o.channel === "trade" ? "Trade" : "Shop"} order · placed ${dateTime(o.created_at)}`}>
        <OrderPill status={o.status} label={o.status.replace("_", " ").replace(/^./, (c: string) => c.toUpperCase())} />
        <Link href="/admin/xero" className={`pill ${xq?.status === "error" ? "bg-coral/10 text-coral" : inv ? "bg-kelp/15 text-kelp" : "bg-navy/5 text-navy/75"}`} title={xq?.last_error ?? xq?.note ?? undefined}>{xeroText}</Link>
        {inv && !isMock() && <a href={xeroInvoiceUrl(inv.xero_id)} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm bg-white">Open in Xero<ExternalLink className="size-3.5" aria-hidden /></a>}
      </AdminTitle>

      <ol className="card mb-6 grid grid-cols-5 gap-2 p-5" aria-label="Order progress">
        {flow.map((st, i) => {
          const done = !closed && i <= at, now = !closed && i === at;
          return (
            <li key={st} className="relative flex flex-col items-center gap-2 text-center text-xs font-semibold">
              {i > 0 && <span className={`absolute top-4 right-1/2 h-0.5 w-full -translate-x-4 ${done ? "bg-ocean" : "bg-mist"}`} aria-hidden />}
              <span className={`relative grid size-8 place-items-center rounded-full ${now ? "bg-sun text-navy ring-4 ring-sun/25" : done ? "bg-ocean text-white" : "bg-mist text-navy/60"}`}>{done && !now ? <Check className="size-4" aria-hidden /> : i + 1}</span>
              <span className={done ? "text-navy" : "text-navy/65"}>{STEP[st]}</span>
            </li>
          );
        })}
      </ol>
      {closed && <p className="-mt-3 mb-6 rounded-xl bg-coral/10 px-4 py-3 text-sm font-semibold text-coral">This order was {o.status}. {o.stock_applied ? "" : "Stock has been returned."}</p>}

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <section className="card admin-table overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>Item</th><th className="text-right">Qty</th><th className="text-right">Unit</th><th className="text-right">Line</th></tr></thead>
              <tbody>{o.order_lines.map((l: { id: number; sku: string; name: string; qty: number; unit_pence: number; line_pence: number }) => (
                <tr key={l.id}><td><span className="block font-semibold">{l.name}</span><span className="font-mono text-xs text-navy/70">{l.sku}</span></td><td className="tnum text-right">× {l.qty}</td><td className="tnum text-right">{money(l.unit_pence)}</td><td className="tnum text-right font-semibold">{money(l.line_pence)}</td></tr>
              ))}</tbody>
            </table>
          </div>
          <dl className="ml-auto w-full max-w-xs space-y-1.5 border-t border-mist p-5 text-sm">
            <div className="flex justify-between"><dt className="text-navy/75">Subtotal {o.prices_include_vat ? "" : "ex VAT"}</dt><dd className="tnum">{money(o.subtotal_pence)}</dd></div>
            <div className="flex justify-between"><dt className="text-navy/75">Delivery</dt><dd className="tnum">{money(o.shipping_pence)}</dd></div>
            <div className="flex justify-between"><dt className="text-navy/75">VAT {o.prices_include_vat ? "(included)" : ""}</dt><dd className="tnum">{money(o.vat_pence)}</dd></div>
            <div className="flex justify-between border-t border-mist pt-2 text-lg font-bold"><dt>Total</dt><dd className="tnum">{money(o.total_pence)}</dd></div>
          </dl>
          {o.notes && <p className="m-5 mt-0 rounded-xl bg-sun/15 p-3 text-sm"><strong>Customer note:</strong> {o.notes}</p>}
        </section>
        <aside className="space-y-4">
          {(NEXT[o.channel][o.status] ?? []).length > 0 && (
            <div className="card space-y-2 border-ocean/30! p-5">
              <p className="font-bold">Next step</p>
              {NEXT[o.channel][o.status].map((to) => (
                <form key={to} action={setOrderStatus.bind(null, o.id)}><input type="hidden" name="to" value={to} /><button className={`btn btn-sm w-full ${to === "cancelled" || to === "refunded" ? "btn-ghost text-coral" : "btn-primary"}`}>{LABEL[to] ?? to}</button></form>
              ))}
            </div>
          )}
          <div className="card p-5 text-sm">
            <div className="flex items-center gap-3"><Avatar name={acct?.company_name ?? o.name} tone={acct ? "navy" : "ocean"} /><div className="min-w-0"><p className="font-bold">{o.name}</p>{acct && <Link href={`/admin/trade/${acct.id}`} className="inline-flex items-center gap-1 text-ocean hover:underline"><Building2 className="size-3.5" aria-hidden />{acct.company_name}</Link>}</div></div>
            <ul className="mt-4 space-y-2 text-navy/80">
              <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0 text-ocean" aria-hidden /><a href={`mailto:${o.email}`} className="break-all hover:text-ocean">{o.email}</a></li>
              {o.phone && <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-ocean" aria-hidden /><a href={`tel:${o.phone}`} className="hover:text-ocean">{o.phone}</a></li>}
              <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-ocean" aria-hidden />{[addr.line1, addr.line2, addr.city, addr.postcode].filter(Boolean).join(", ") || "No address"}</li>
            </ul>
            {o.customer_ref && <p className="mt-4 rounded-lg bg-foam px-3 py-2">PO / ref: <strong>{o.customer_ref}</strong></p>}
            <p className="mt-3 text-xs text-navy/70">{o.stock_applied ? "Stock has been taken for this order." : "Stock not yet taken."}{o.stripe_payment_intent && <> · Stripe {o.stripe_payment_intent}</>}</p>
          </div>
          <div className="card p-5 text-sm">
            <p className="font-bold">History</p>
            <ol className="mt-3 space-y-3 border-l-2 border-mist pl-4">{log?.map((a, i) => <li key={i} className="relative"><span className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-ocean" aria-hidden /><p>{a.body}</p><p className="flex items-center gap-1 text-xs text-navy/70"><Clock className="size-3" aria-hidden />{dateTime(a.created_at)}</p></li>)}</ol>
            {!log?.length && <p className="mt-2 text-navy/70">Nothing yet.</p>}
          </div>
        </aside>
      </div>
    </>
  );
}
