import { saveProduct } from "@/app/admin/actions";
import { MediaField } from "../homepage/media-field";

type Opt = { id: string; name: string };
export function ProductForm({ product, brands, categories }: {
  product?: { id: string; name: string; brand_id: string; category_id: string | null; description: string | null; image_url: string | null; status: string; show_retail: boolean; show_trade: boolean; special_order: boolean; clearance: boolean; trade_min_qty: number; trade_notes: string | null; option_names: string[] };
  brands: Opt[]; categories: (Opt & { brand_id: string; brand: string })[];
}) {
  const p = product;
  return (
    <form action={saveProduct.bind(null, p?.id ?? null)} className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div className="card h-fit p-5"><MediaField name="image_url" kind="product" label="Photo" initial={p?.image_url && p.image_url !== "none" ? p.image_url : ""} accept="image/*" hint="JPG, PNG or WebP. White background looks best." /></div>
      <div className="card grid content-start gap-4 p-6 md:grid-cols-2">
      <div className="md:col-span-2"><label className="label" htmlFor="name">Name</label><input id="name" name="name" defaultValue={p?.name} required className="input" /></div>
      <div><label className="label" htmlFor="brand_id">Brand</label><select id="brand_id" name="brand_id" defaultValue={p?.brand_id} className="input">{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
      <div><label className="label" htmlFor="category_id">Category</label><select id="category_id" name="category_id" defaultValue={p?.category_id ?? ""} className="input"><option value="">None</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.brand}: {c.name}</option>)}</select></div>
      <div className="md:col-span-2"><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" defaultValue={p?.description ?? ""} rows={3} className="input" /></div>
      <div><label className="label" htmlFor="option_names">Options (comma separated)</label><input id="option_names" name="option_names" defaultValue={p?.option_names.join(", ")} className="input" placeholder="Size, Colour" /></div>
      <div><label className="label" htmlFor="trade_min_qty">Trade minimum order</label><input id="trade_min_qty" name="trade_min_qty" type="number" min={1} defaultValue={p?.trade_min_qty ?? 1} className="input" /></div>
      <div><label className="label" htmlFor="status">Status</label><select id="status" name="status" defaultValue={p?.status ?? "active"} className="input"><option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option></select></div>
      <div className="md:col-span-2"><label className="label" htmlFor="trade_notes">Trade notes (shown to trade customers)</label><input id="trade_notes" name="trade_notes" defaultValue={p?.trade_notes ?? ""} className="input" /></div>
      <div className="flex flex-wrap gap-2 text-sm md:col-span-2">
        {([["show_retail", "Show in shop", p?.show_retail ?? true], ["show_trade", "Show to trade / API", p?.show_trade ?? true], ["special_order", "Special order", p?.special_order ?? false], ["clearance", "Clearance", p?.clearance ?? false]] as const).map(([n, l, d]) => (
          <label key={n} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line px-3 py-2 has-checked:border-ocean has-checked:bg-ocean/5"><input type="checkbox" name={n} defaultChecked={d} /> {l}</label>
        ))}
      </div>
      <div><button className="btn btn-primary">{p ? "Save product" : "Create product"}</button></div>
      </div>
    </form>
  );
}
