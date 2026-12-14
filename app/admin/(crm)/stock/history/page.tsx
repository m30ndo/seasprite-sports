import { supabaseAdmin } from "@/lib/supabase";
import { dateTime } from "@/lib/format";
import { AdminTitle } from "@/components/admin-ui";
import { History as HistoryIcon } from "lucide-react";

export default async function History() {
  const { data } = await supabaseAdmin().from("stock_movements").select("id, on_hand_delta, due_delta, reason, reference, note, created_at, variant:variants(sku, title, product:products(name))").order("created_at", { ascending: false }).limit(300);
  return (
    <>
      <AdminTitle icon={<HistoryIcon className="size-6" aria-hidden />} sub="Last 300 changes" title="Stock history" />
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>When</th><th>Item</th><th>SKU</th><th className="text-right">On hand</th><th className="text-right">Due</th><th>Reason</th><th>Ref / note</th></tr></thead>
          <tbody>{(data ?? []).map((m) => {
            const v = m.variant as unknown as { sku: string; title: string; product: { name: string } };
            const sign = (n: number) => (n > 0 ? `+${n}` : n ? String(n) : "");
            return <tr key={m.id}><td className="whitespace-nowrap">{dateTime(m.created_at)}</td><td>{v?.product.name} {v?.title !== "Default" && v?.title}</td><td className="text-xs">{v?.sku}</td><td className="tnum text-right">{sign(m.on_hand_delta)}</td><td className="tnum text-right">{sign(m.due_delta)}</td><td className="capitalize">{m.reason.replace("_", " ")}</td><td className="text-sm text-navy/70">{[m.reference, m.note].filter(Boolean).join(" · ")}</td></tr>;
          })}</tbody>
        </table>
      </div>
    </>
  );
}
