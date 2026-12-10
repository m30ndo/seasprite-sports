import { saveCatalog } from "@/app/admin/actions";

export function CatalogForm({ catalog, brands, products, brandIds, productIds }: {
  catalog?: { id: string; name: string; description: string | null };
  brands: { id: string; name: string }[];
  products: { id: string; name: string; brand: string }[];
  brandIds: Set<string>; productIds: Set<string>;
}) {
  const grouped = new Map<string, typeof products>();
  products.forEach((p) => grouped.set(p.brand, [...(grouped.get(p.brand) ?? []), p]));
  return (
    <form action={saveCatalog.bind(null, catalog?.id ?? null)} className="card space-y-5 bg-white p-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" defaultValue={catalog?.name} required className="input" /></div>
        <div><label className="label" htmlFor="description">Description</label><input id="description" name="description" defaultValue={catalog?.description ?? ""} className="input" /></div>
      </div>
      <fieldset>
        <legend className="label">Whole brands (includes new products automatically)</legend>
        <div className="flex flex-wrap gap-4">{brands.map((b) => <label key={b.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="brand_ids" value={b.id} defaultChecked={brandIds.has(b.id)} /> {b.name}</label>)}</div>
      </fieldset>
      <fieldset>
        <legend className="label">Or pick individual products</legend>
        <div className="max-h-[480px] space-y-3 overflow-y-auto rounded-lg border border-line p-3">
          {[...grouped].map(([brand, list]) => (
            <div key={brand}><p className="text-xs font-bold uppercase text-navy/50">{brand}</p>
              <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <label key={p.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="product_ids" value={p.id} defaultChecked={productIds.has(p.id)} /> {p.name}</label>)}</div>
            </div>
          ))}
        </div>
      </fieldset>
      <button className="btn btn-primary">{catalog ? "Save catalogue" : "Create catalogue"}</button>
    </form>
  );
}
