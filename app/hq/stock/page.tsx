import Link from "next/link";
import { gbp, stockRows, stockTotals, type StockRow } from "@/lib/hq/data";
import { Thumb } from "@/components/admin-ui";
import { Card, HqHeader, Segments } from "../ui";
import { ChevronRight, Search } from "lucide-react";

export const metadata = { title: "Stock" };
const FILTERS = [["", "All"], ["low", "Low"], ["out", "Out"], ["due", "Due in"]] as const;

export default async function HqStock({ searchParams }: { searchParams: Promise<{ q?: string; f?: string; b?: string }> }) {
  const sp = await searchParams;
  const all = await stockRows();
  const t = stockTotals(all);
  const bmap = new Map<string, { slug: string; name: string; logo: string | null; sort: number; n: number; alert: number }>();
  for (const r of all) { const b = r.product.brand; if (!b) continue; const e = bmap.get(b.slug) ?? { slug: b.slug, name: b.name, logo: b.logo_url, sort: b.sort, n: 0, alert: 0 }; e.n++; if (r.track_stock && r.stock_on_hand <= 2) e.alert++; bmap.set(b.slug, e); }
  const brands = [...bmap.values()].sort((a, b) => a.sort - b.sort);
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
      <main className="relative px-4">
        <form className="hq-in relative [--d:2]" role="search">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink/50" aria-hidden />
          <input name="q" defaultValue={sp.q} placeholder="Search name or SKU" aria-label="Search stock" className="hq-input h-14 w-full rounded-[20px] pr-4 pl-12 text-base outline-none backdrop-blur focus:ring-2 focus:ring-accent" />
          {sp.f && <input type="hidden" name="f" value={sp.f} />}{sp.b && <input type="hidden" name="b" value={sp.b} />}
        </form>
        <nav aria-label="Brand" className="hq-in -mx-4 mt-3 flex [--d:3] snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {[{ slug: "", name: "All brands", logo: null, n: all.length, alert: 0 }, ...brands].map((b) => {
            const on = (sp.b ?? "") === b.slug;
            return (
              <Link key={b.slug || "all"} href={qs({ b: b.slug || undefined })} aria-current={on ? "true" : undefined} aria-label={`${b.name}, ${b.n} lines`}
                className={`relative flex h-[68px] w-28 shrink-0 snap-start flex-col items-center justify-center gap-1 rounded-2xl px-2 transition active:scale-95 ${on ? "bg-ink text-[var(--hq-bg)] shadow-[0_10px_30px_-12px_var(--hq-glow)]" : "hq-card"}`}>
                {b.logo?.startsWith("http")
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={b.logo} alt="" className={`h-6 max-w-[84px] object-contain ${on ? "brightness-0 invert [[data-theme=light]_&]:invert-0 [[data-theme=light]_&]:brightness-100" : "opacity-80 [[data-theme=dark]_&]:brightness-0 [[data-theme=dark]_&]:invert"}`} />
                  : <span className="display line-clamp-2 text-center text-[15px] leading-none">{b.name}</span>}
                <span className={`tnum text-[11px] ${on ? "opacity-60" : "text-ink/50"}`}>{b.n}</span>
                {b.alert > 0 && <span className="tnum absolute top-1 right-1 grid min-w-5 place-items-center rounded-full bg-coral/12 px-1 text-[10px] font-bold text-coral">{b.alert}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="hq-in mt-2 [--d:4]"><Segments label="Stock filter" items={FILTERS.map(([f, l]) => ({ href: qs({ f: f || undefined }), label: l, on: (sp.f ?? "") === f }))} /></div>
        <p className="mt-3 px-1 text-xs text-ink/50">{groups.size} products{groups.size > 80 ? ", showing the first 80. Search to narrow down." : ""}</p>
        <div className="hq-list mt-2 space-y-2.5">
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
                  <span className="text-xs text-ink/50">{p.brand?.name} · {rows.length} option{rows.length === 1 ? "" : "s"}</span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    {low > 0 && <span className="pill bg-sun/20 py-0! text-[11px]! text-sun-ink">{low} low</span>}
                    {out > 0 && <span className="pill bg-coral/10 py-0! text-[11px]! text-coral">{out} out</span>}
                    {!counted.length && <span className="pill bg-ink/8 py-0! text-[11px]! text-ink/60">Not counted</span>}
                  </span>
                </span>
                {counted.length > 0 && <span className="text-right"><span className={`display tnum block text-2xl leading-none ${units === 0 ? "text-coral" : ""}`}>{units}</span><span className="text-[11px] text-ink/50">units</span></span>}
                <ChevronRight className="size-4 shrink-0 text-ink/30" aria-hidden />
              </Card>
            );
          })}
          {!list.length && <Card className="text-center text-sm text-ink/50">Nothing matches.</Card>}
        </div>
      </main>
    </>
  );
}
