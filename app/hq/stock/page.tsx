import Link from "next/link";
import { gbp, stockRows, stockTotals, type StockRow } from "@/lib/hq/data";
import { Thumb } from "@/components/admin-ui";
import { Card, HqHeader } from "../ui";
import { ChevronRight, Search } from "lucide-react";

export const metadata = { title: "Stock" };
const FILTERS = [["", "All"], ["low", "Low"], ["out", "Out"], ["due", "Due in"]] as const;

export default async function HqStock({ searchParams }: { searchParams: Promise<{ q?: string; f?: string; b?: string }> }) {
  const sp = await searchParams;
  const all = await stockRows();
  const t = stockTotals(all);
  const brands = [...new Map(all.map((r) => [r.product.brand?.slug, r.product.brand?.name])).entries()].filter(([s]) => s) as [string, string][];
  let rows = all;
  if (sp.b) rows = rows.filter((r) => r.product.brand?.slug === sp.b);
  if (sp.q) { const q = sp.q.toLowerCase(); rows = rows.filter((r) => `${r.product.name} ${r.title} ${r.sku}`.toLowerCase().includes(q)); }
  if (sp.f === "low") rows = rows.filter((r) => r.track_stock && r.stock_on_hand > 0 && r.stock_on_hand <= 2);
  if (sp.f === "out") rows = rows.filter((r) => r.track_stock && r.stock_on_hand <= 0);
  if (sp.f === "due") rows = rows.filter((r) => r.stock_due > 0 || !!r.due_note);
  const groups = new Map<string, { p: StockRow["product"]; rows: StockRow[] }>();
  for (const r of rows.sort((a, b) => a.product.sort - b.product.sort || a.sort - b.sort)) {
    const g = groups.get(r.product.id) ?? { p: r.product, rows: [] }; g.rows.push(r); groups.set(r.product.id, g);
  }
  const list = [...groups.values()].slice(0, 80);
  const qs = (patch: Record<string, string | undefined>) => "?" + new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <HqHeader title="Stock" sub={<><span className="tnum">{t.units.toLocaleString("en-GB")}</span> units · {gbp(t.value)} at trade</>} />
      <main className="relative -mt-10 px-4">
        <form className="relative" role="search">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-navy/55" aria-hidden />
          <input name="q" defaultValue={sp.q} placeholder="Search name or SKU" aria-label="Search stock" className="h-14 w-full rounded-[20px] bg-white pr-4 pl-12 text-base shadow-[0_8px_24px_-8px_rgba(14,27,77,.15)] outline-none focus:ring-2 focus:ring-ocean" />
          {sp.f && <input type="hidden" name="f" value={sp.f} />}{sp.b && <input type="hidden" name="b" value={sp.b} />}
        </form>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {FILTERS.map(([f, l]) => <Link key={f} href={qs({ f: f || undefined })} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${(sp.f ?? "") === f ? "bg-navy text-white" : "bg-white text-navy/75"}`}>{l}</Link>)}
          <span className="w-px shrink-0 bg-line" />
          {brands.map(([s, n]) => <Link key={s} href={qs({ b: sp.b === s ? undefined : s })} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap ${sp.b === s ? "bg-ocean text-white" : "bg-white text-navy/75"}`}>{n}</Link>)}
        </div>
        <p className="mt-3 px-1 text-xs text-navy/70">{groups.size} products{groups.size > 80 ? ", showing the first 80. Search to narrow down." : ""}</p>
        <div className="mt-2 space-y-2.5">
          {list.map(({ p, rows }) => {
            const counted = rows.filter((r) => r.track_stock);
            const units = counted.reduce((n, r) => n + Math.max(0, r.stock_on_hand), 0);
            const low = counted.filter((r) => r.stock_on_hand > 0 && r.stock_on_hand <= 2).length;
            const out = counted.filter((r) => r.stock_on_hand <= 0).length;
            return (
              <Card key={p.id} href={`/hq/stock/${p.id}`} className="flex items-center gap-3 p-3!">
                <Thumb src={p.image_url} size="size-14" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="text-xs text-navy/70">{p.brand?.name} · {rows.length} option{rows.length === 1 ? "" : "s"}</span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    {low > 0 && <span className="pill bg-sun/20 py-0! text-[11px]! text-sun-ink">{low} low</span>}
                    {out > 0 && <span className="pill bg-coral/10 py-0! text-[11px]! text-coral">{out} out</span>}
                    {!counted.length && <span className="pill bg-navy/8 py-0! text-[11px]! text-navy/75">Not counted</span>}
                  </span>
                </span>
                {counted.length > 0 && <span className="text-right"><span className="display tnum block text-2xl leading-none">{units}</span><span className="text-[11px] text-navy/70">units</span></span>}
                <ChevronRight className="size-4 shrink-0 text-navy/40" aria-hidden />
              </Card>
            );
          })}
          {!list.length && <Card className="text-center text-sm text-navy/70">Nothing matches.</Card>}
        </div>
      </main>
    </>
  );
}
