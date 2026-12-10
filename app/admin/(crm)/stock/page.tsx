import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { money } from "@/lib/format";
import { stockStatus } from "@/lib/stock";
import { PageTitle, StockPill } from "@/components/ui";
import { setStock } from "@/app/admin/actions";
import { ImportForm } from "./import-form";

type Search = { brand?: string; q?: string; filter?: string };

export default async function StockPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const sb = supabaseAdmin();
  const [{ data: brands }, { data }] = await Promise.all([
    sb.from("brands").select("id, slug, name").order("sort"),
    sb.from("variants").select("id, sku, title, track_stock, availability, stock_on_hand, stock_due, due_note, due_date, trade_pence, rrp_pence, sort, product:products!inner(id, name, sort, brand_id)").eq("active", true),
  ]);
  type Row = NonNullable<typeof data>[number] & { product: { id: string; name: string; sort: number; brand_id: string } };
  let rows = (data ?? []) as Row[];
  const brand = brands?.find((b) => b.slug === sp.brand);
  if (brand) rows = rows.filter((r) => r.product.brand_id === brand.id);
  if (sp.q) { const q = sp.q.toLowerCase(); rows = rows.filter((r) => `${r.product.name} ${r.title} ${r.sku}`.toLowerCase().includes(q)); }
  if (sp.filter === "low") rows = rows.filter((r) => r.track_stock && r.stock_on_hand > 0 && r.stock_on_hand <= 2);
  if (sp.filter === "out") rows = rows.filter((r) => r.track_stock && r.stock_on_hand <= 0);
  if (sp.filter === "due") rows = rows.filter((r) => r.stock_due > 0 || r.due_note);
  rows.sort((a, b) => a.product.sort - b.product.sort || a.sort - b.sort);
  const qs = (patch: Partial<Search>) => "?" + new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <PageTitle eyebrow={`${rows.length} lines`} title="Stock">
        <div className="flex gap-2 text-sm">
          <Link href="/admin/stock/history" className="btn btn-ghost btn-sm bg-white">History</Link>
          <a href={`/admin/stock/export${qs({})}`} className="btn btn-ghost btn-sm bg-white">Export CSV</a>
        </div>
      </PageTitle>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <form className="flex gap-2"><input name="q" defaultValue={sp.q} placeholder="Search name or SKU" className="input w-56! bg-white" aria-label="Search" />{sp.brand && <input type="hidden" name="brand" value={sp.brand} />}</form>
        <Link href={qs({ brand: undefined })} className={`btn btn-sm ${!sp.brand ? "btn-primary" : "btn-ghost bg-white"}`}>All brands</Link>
        {brands?.map((b) => <Link key={b.id} href={qs({ brand: b.slug })} className={`btn btn-sm ${sp.brand === b.slug ? "btn-primary" : "btn-ghost bg-white"}`}>{b.name}</Link>)}
        <span className="mx-2 h-6 w-px bg-line" />
        {[["", "Everything"], ["low", "Low"], ["out", "Out"], ["due", "Due in"]].map(([f, l]) => <Link key={f} href={qs({ filter: f || undefined })} className={`btn btn-sm ${(sp.filter ?? "") === f ? "btn-primary" : "btn-ghost bg-white"}`}>{l}</Link>)}
      </div>
      <ImportForm />
      <div className="card mt-4 overflow-x-auto">
        <table className="table">
          <thead><tr><th>Product</th><th>Option</th><th>SKU</th><th>Status</th><th colSpan={4}>On hand · Due in · Due note</th><th className="text-right">Trade</th><th className="text-right">RRP</th><th /></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id}>
              <td><Link href={`/admin/products/${r.product.id}`} className="font-medium hover:text-ocean">{r.product.name}</Link></td>
              <td>{r.title === "Default" ? "" : r.title}</td>
              <td className="text-xs text-navy/60">{r.sku}</td>
              <td><StockPill status={stockStatus(r as never)} /></td>
              <td colSpan={4} className="p-0!">
                <form action={setStock.bind(null, r.id)} className="flex items-center gap-2 px-3 py-1.5">
                  {r.track_stock
                    ? <input name="on_hand" type="number" defaultValue={r.stock_on_hand} className="input w-20! py-1! text-center" aria-label={`On hand ${r.sku}`} />
                    : <select name="availability" defaultValue={r.availability} className="input w-20! px-1! py-1! text-xs" aria-label={`Availability ${r.sku}`}><option value="in_stock">In stock</option><option value="out_of_stock">Out</option><option value="special_order">Special</option><option value="on_request">Ask</option></select>}
                  <input name="due" type="number" min={0} defaultValue={r.stock_due} className="input w-20! py-1! text-center" aria-label={`Due ${r.sku}`} />
                  <input name="due_note" defaultValue={r.due_note ?? ""} placeholder="e.g. Early Jan" className="input w-32! py-1!" aria-label={`Due note ${r.sku}`} />
                  <button className="btn btn-ghost btn-sm ml-auto">Save</button>
                </form>
              </td>
              <td className="tnum text-right">{money(r.trade_pence)}</td>
              <td className="tnum text-right">{money(r.rrp_pence)}</td>
              <td />
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
