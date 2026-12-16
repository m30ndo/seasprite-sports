import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { stockStatus } from "@/lib/stock";
import { StockPill } from "@/components/ui";
import { Thumb } from "@/components/admin-ui";
import { gbp } from "@/lib/hq/data";
import { Card, HqHeader } from "../../ui";
import { Stepper } from "./stepper";

export default async function HqProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: p } = await supabaseAdmin().from("products").select("id, name, image_url, brand:brands(name), variants(id, sku, title, active, sort, track_stock, availability, stock_on_hand, stock_due, due_note, due_date, trade_pence, rrp_pence)").eq("id", id).maybeSingle();
  if (!p) notFound();
  const vs = p.variants.filter((v) => v.active).sort((a, b) => a.sort - b.sort);
  const brand = p.brand as unknown as { name: string } | null;
  const units = vs.filter((v) => v.track_stock).reduce((n, v) => n + Math.max(0, v.stock_on_hand), 0);
  return (
    <>
      <HqHeader title={p.name} sub={`${brand?.name ?? ""} · ${units} units on hand`} back="/hq/stock" />
      <main className="hq-main relative space-y-2.5 px-4">
        <Card className="flex items-center gap-4"><Thumb src={p.image_url} size="size-20" /><p className="text-sm text-white/65">Tap − or + as you count, then Save. Every change is logged in the stock history.</p></Card>
        {vs.map((v) => (
          <Card key={v.id}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0"><p className="font-bold">{v.title === "Default" ? "Standard" : v.title}</p><p className="font-mono text-xs text-white/50">{v.sku}</p></div>
              <div className="text-right"><StockPill status={stockStatus(v as never)} /><p className="tnum mt-1 text-xs text-white/50">Trade {gbp(v.trade_pence ?? 0, 2)} · RRP {gbp(v.rrp_pence ?? 0, 2)}</p></div>
            </div>
            {v.track_stock ? <Stepper id={v.id} label={v.title} onHand={v.stock_on_hand} due={v.stock_due} />
              : <p className="rounded-xl bg-white/[.06] px-3 py-2 text-sm text-white/65">Not counted. Change availability in the <Link href={`/admin/products/${p.id}`} className="font-semibold text-surf">full admin</Link>.</p>}
          </Card>
        ))}
      </main>
    </>
  );
}
