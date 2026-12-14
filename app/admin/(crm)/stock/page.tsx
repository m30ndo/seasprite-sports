import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { money } from "@/lib/format";
import { stockStatus } from "@/lib/stock";
import { StockPill } from "@/components/ui";
import { setStock } from "@/app/admin/actions";
import { AdminTitle, BrandPicker, EmptyRow, Pager, SearchField, Segmented, TableCard, Thumb, Toolbar } from "@/components/admin-ui";
import { Boxes, Download, History } from "lucide-react";
import { ImportForm } from "./import-form";

type Search = { brand?: string; q?: string; filter?: string; page?: string };
const PER = 20; // products per page

export default async function StockPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const sb = supabaseAdmin();
  const [{ data: brands }, { data }] = await Promise.all([
    sb.from("brands").select("id, slug, name, logo_url").order("sort"),
    sb.from("variants").select("id, sku, title, track_stock, availability, stock_on_hand, stock_due, due_note, due_date, trade_pence, rrp_pence, sort, product:products!inner(id, name, sort, brand_id, image_url, category:categories(slug))").eq("active", true),
  ]);
  type Row = NonNullable<typeof data>[number] & { product: { id: string; name: string; sort: number; brand_id: string; image_url: string | null; category: { slug: string } | null } };
  let rows = (data ?? []) as Row[];
  const perBrand = new Map<string, { n: number; alert: number }>();
  for (const r of rows) { const c = perBrand.get(r.product.brand_id) ?? { n: 0, alert: 0 }; c.n++; if (r.track_stock && r.stock_on_hand <= 2) c.alert++; perBrand.set(r.product.brand_id, c); }
  const allLines = rows.length;
  const brand = brands?.find((b) => b.slug === sp.brand);
  if (brand) rows = rows.filter((r) => r.product.brand_id === brand.id);
  if (sp.q) { const q = sp.q.toLowerCase(); rows = rows.filter((r) => `${r.product.name} ${r.title} ${r.sku}`.toLowerCase().includes(q)); }
  const isLow = (r: Row) => r.track_stock && r.stock_on_hand > 0 && r.stock_on_hand <= 2;
  const isOut = (r: Row) => r.track_stock && r.stock_on_hand <= 0;
  const isDue = (r: Row) => r.stock_due > 0 || !!r.due_note;
  const counts = { low: rows.filter(isLow).length, out: rows.filter(isOut).length, due: rows.filter(isDue).length, all: rows.length };
  if (sp.filter === "low") rows = rows.filter(isLow);
  if (sp.filter === "out") rows = rows.filter(isOut);
  if (sp.filter === "due") rows = rows.filter(isDue);
  rows.sort((a, b) => a.product.sort - b.product.sort || a.sort - b.sort);

  // Group option rows under their product, then page by product.
  const groups: { product: Row["product"]; rows: Row[] }[] = [];
  for (const r of rows) { const g = groups.at(-1); if (g?.product.id === r.product.id) g.rows.push(r); else groups.push({ product: r.product, rows: [r] }); }
  const pages = Math.max(1, Math.ceil(groups.length / PER));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const shown = groups.slice((page - 1) * PER, page * PER);
  const qs = (patch: Partial<Search>) => "?" + new URLSearchParams(Object.entries({ ...sp, page: undefined, ...patch }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <AdminTitle title="Stock" icon={<Boxes className="size-6" aria-hidden />} sub={`${counts.all} lines. Change a number and press Save on that row.`}>
        <Link href="/admin/stock/history" className="btn btn-ghost btn-sm bg-white"><History className="size-4" aria-hidden />History</Link>
        <a href={`/admin/stock/export${qs({})}`} className="btn btn-ghost btn-sm bg-white"><Download className="size-4" aria-hidden />Export CSV</a>
      </AdminTitle>
      <Toolbar>
        <SearchField value={sp.q} placeholder="Search name or SKU" hidden={{ brand: sp.brand, filter: sp.filter }} />
        <Segmented label="Stock filter" options={[
          { href: qs({ filter: undefined }), label: "Everything", on: !sp.filter },
          { href: qs({ filter: "low" }), label: "Low", on: sp.filter === "low", count: counts.low },
          { href: qs({ filter: "out" }), label: "Out", on: sp.filter === "out", count: counts.out },
          { href: qs({ filter: "due" }), label: "Due in", on: sp.filter === "due", count: counts.due },
        ]} />
      </Toolbar>
      <BrandPicker allHref={qs({ brand: undefined })} allCount={allLines}
        brands={(brands ?? []).filter((b) => perBrand.get(b.id)?.n).map((b) => ({ slug: b.slug, name: b.name, logo_url: b.logo_url, href: qs({ brand: b.slug }), on: brand?.id === b.id, count: perBrand.get(b.id)!.n, alert: perBrand.get(b.id)!.alert }))} />
      <ImportForm />
      <TableCard
        empty={!shown.length && <EmptyRow icon={<Boxes className="size-6" aria-hidden />} title="Nothing matches" text="Try another filter or search." />}
        footer={<Pager page={page} pages={pages} total={groups.length} per={PER} href={(n) => qs({ page: String(n) })} />}>
        <table className="table">
          <thead><tr><th>Option</th><th>SKU</th><th>Status</th><th>On hand</th><th>Due in</th><th>Due note</th><th /><th className="text-right">Trade</th><th className="text-right">RRP</th></tr></thead>
          {shown.map((g) => (
            <tbody key={g.product.id} className="border-t-[6px] border-foam first:border-t-0">
              <tr className="bg-foam/50">
                <td colSpan={9}>
                  <Link href={`/admin/products/${g.product.id}`} className="group flex items-center gap-3">
                    <Thumb src={g.product.image_url} category={g.product.category?.slug} size="size-9" />
                    <span className="font-bold group-hover:text-ocean">{g.product.name}</span>
                    <span className="text-xs text-navy/70">{g.rows.length} option{g.rows.length === 1 ? "" : "s"}</span>
                  </Link>
                </td>
              </tr>
              {g.rows.map((r) => {
                const f = `s-${r.id}`;
                return (
                  <tr key={r.id}>
                    <td className="pl-8! font-medium">{r.title === "Default" ? <span className="text-navy/70">Standard</span> : r.title}</td>
                    <td className="font-mono text-xs whitespace-nowrap text-navy/75">{r.sku}</td>
                    <td><StockPill status={stockStatus(r as never)} /></td>
                    <td>{r.track_stock
                      ? <input form={f} name="on_hand" type="number" defaultValue={r.stock_on_hand} className={`input w-20! py-1.5! text-center font-semibold ${r.stock_on_hand <= 0 ? "text-coral" : ""}`} aria-label={`On hand ${r.sku}`} />
                      : <select form={f} name="availability" defaultValue={r.availability} className="input w-36! px-2! py-1.5! text-sm" aria-label={`Availability ${r.sku}`}><option value="in_stock">In stock</option><option value="out_of_stock">Out</option><option value="special_order">Special order</option><option value="on_request">Ask</option></select>}</td>
                    <td><input form={f} name="due" type="number" min={0} defaultValue={r.stock_due} className="input w-20! py-1.5! text-center" aria-label={`Due ${r.sku}`} /></td>
                    <td><input form={f} name="due_note" defaultValue={r.due_note ?? ""} placeholder="e.g. Early Jan" className="input w-36! py-1.5!" aria-label={`Due note ${r.sku}`} /></td>
                    <td><form id={f} action={setStock.bind(null, r.id)}><button className="btn btn-ghost btn-sm bg-white">Save</button></form></td>
                    <td className="tnum text-right">{money(r.trade_pence)}</td>
                    <td className="tnum text-right">{money(r.rrp_pence)}</td>
                  </tr>
                );
              })}
            </tbody>
          ))}
        </table>
      </TableCard>
    </>
  );
}
