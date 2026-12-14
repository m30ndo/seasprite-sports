import { requireTrade } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { date, money } from "@/lib/format";
import { PageTitle, Empty, OrderPill } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/translate";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const t = await getT(); return { title: t("trade.orders") }; }

export default async function TradeOrders() {
  const { account } = await requireTrade();
  const t = await getT();
  const { data: orders } = await supabaseAdmin().from("orders").select("id, number, status, subtotal_pence, total_pence, created_at, customer_ref, order_lines(sku, name, qty, unit_pence)").eq("account_id", account.id).order("created_at", { ascending: false });
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle eyebrow={account.company_name} title={t("trade.orders")} />
      {orders?.length ? <div className="space-y-4">{orders.map((o) => (
        <details key={o.id} className="card group p-5 transition open:shadow-soft">
          <summary className="flex cursor-pointer flex-wrap items-center gap-x-6 gap-y-1">
            <span className="font-bold">#{o.number}</span><span>{date(o.created_at)}</span>{o.customer_ref && <span className="text-navy/60">{t("trade.ref", { ref: o.customer_ref })}</span>}
            <OrderPill status={o.status} label={t(`orderStatus.${o.status}` as MessageKey)} /><span className="tnum ml-auto font-semibold">{t("trade.exVat", { amount: money(o.subtotal_pence) })}</span>
          </summary>
          <table className="table mt-4"><tbody>{o.order_lines.map((l) => (
            <tr key={l.sku}><td className="text-xs text-navy/60">{l.sku}</td><td>{l.name}</td><td className="tnum text-right">{l.qty} × {money(l.unit_pence)}</td></tr>
          ))}</tbody></table>
        </details>
      ))}</div> : <Empty>{t("common.noOrders")}</Empty>}
    </div>
  );
}
