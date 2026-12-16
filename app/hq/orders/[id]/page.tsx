import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { setOrderStatus } from "@/app/admin/actions";
import { OrderPill } from "@/components/ui";
import { gbp } from "@/lib/hq/data";
import { Card, HqHeader, K } from "../../ui";
import { Mail, MapPin, Phone } from "lucide-react";

const NEXT: Record<string, Record<string, string[]>> = {
  retail: { pending_payment: ["paid", "cancelled"], paid: ["picking", "shipped", "refunded"], picking: ["shipped"], shipped: ["completed", "refunded"], completed: ["refunded"] },
  trade: { submitted: ["confirmed", "cancelled"], confirmed: ["picking", "shipped", "cancelled"], picking: ["shipped"], shipped: ["completed"] },
};
const LABEL: Record<string, string> = { paid: "Mark paid", confirmed: "Confirm order", picking: "Start picking", shipped: "Mark shipped", completed: "Complete", cancelled: "Cancel order", refunded: "Refund" };

export default async function HqOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: o } = await supabaseAdmin().from("orders").select("*, order_lines(id, sku, name, qty, line_pence), account:trade_accounts(company_name)").eq("id", id).maybeSingle();
  if (!o) notFound();
  const acct = o.account as { company_name: string } | null;
  const addr = (o.shipping_address ?? {}) as Record<string, string | null>;
  const next = NEXT[o.channel]?.[o.status] ?? [];
  return (
    <>
      <HqHeader title={`#${o.number}`} sub={`${acct?.company_name ?? o.name} · ${o.channel === "trade" ? "Trade" : "Shop"}`} back="/hq/orders" />
      <main className="hq-main relative space-y-3 px-4">
        <Card>
          <div className="flex items-center justify-between"><K>Status</K><OrderPill status={o.status} label={o.status.replace("_", " ")} /></div>
          <p className="display tnum mt-2 text-5xl">{gbp(o.total_pence, 2)}</p>
          {o.customer_ref && <p className="mt-1 text-sm text-white/65">PO / ref <b>{o.customer_ref}</b></p>}
          {next.length > 0 && <div className="mt-4 grid gap-2">{next.map((to) => (
            <form key={to} action={setOrderStatus.bind(null, o.id)}><input type="hidden" name="to" value={to} />
              <button className={`h-13 min-h-12 w-full rounded-2xl text-sm font-bold transition active:scale-[.98] ${to === "cancelled" || to === "refunded" ? "bg-coral/12 text-coral ring-1 ring-coral/30" : "bg-[linear-gradient(135deg,#3ad1e0,#05b1c5)] text-[#020c18] shadow-[0_12px_30px_-12px_rgba(5,177,197,.8)]"}`}>{LABEL[to] ?? to}</button></form>
          ))}</div>}
        </Card>
        <Card className="p-0!">
          <div className="px-4 pt-4"><K>{o.order_lines.length} item{o.order_lines.length === 1 ? "" : "s"}</K></div>
          <ul className="divide-y divide-white/[.06]">{o.order_lines.map((l: { id: number; sku: string; name: string; qty: number; line_pence: number }) => (
            <li key={l.id} className="flex items-center gap-3 px-4 py-3"><span className="display grid size-9 shrink-0 place-items-center rounded-xl bg-white/[.08] text-lg">{l.qty}</span><span className="min-w-0 flex-1"><span className="block font-semibold">{l.name}</span><span className="font-mono text-xs text-white/50">{l.sku}</span></span><span className="tnum font-semibold">{gbp(l.line_pence, 2)}</span></li>
          ))}</ul>
        </Card>
        <Card className="space-y-3 text-sm">
          <a href={`mailto:${o.email}`} className="flex min-h-11 items-center gap-3"><Mail className="size-5 text-surf" aria-hidden /><span className="break-all">{o.email}</span></a>
          {o.phone && <a href={`tel:${o.phone}`} className="flex min-h-11 items-center gap-3"><Phone className="size-5 text-surf" aria-hidden />{o.phone}</a>}
          <p className="flex items-start gap-3"><MapPin className="size-5 shrink-0 text-surf" aria-hidden />{[addr.line1, addr.line2, addr.city, addr.postcode].filter(Boolean).join(", ") || "No address"}</p>
          {o.notes && <p className="rounded-xl bg-sun/12 p-3 text-sun-ink ring-1 ring-sun/25"><b>Note:</b> {o.notes}</p>}
        </Card>
      </main>
    </>
  );
}
