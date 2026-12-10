import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { PageTitle } from "@/components/ui";

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; brand?: string }> }) {
  const sp = await searchParams;
  const sb = supabaseAdmin();
  const { data: brands } = await sb.from("brands").select("id, slug, name").order("sort");
  let q = sb.from("products").select("id, name, status, show_retail, show_trade, clearance, special_order, brand:brands(name, slug), category:categories(name), variants(stock_on_hand, track_stock)").order("sort");
  if (sp.q) q = q.ilike("name", `%${sp.q}%`);
  const brand = brands?.find((b) => b.slug === sp.brand);
  if (brand) q = q.eq("brand_id", brand.id);
  const { data } = await q;
  return (
    <>
      <PageTitle eyebrow={`${data?.length ?? 0} products`} title="Products"><Link href="/admin/products/new" className="btn btn-primary btn-sm">New product</Link></PageTitle>
      <div className="mb-4 flex flex-wrap gap-2">
        <form><input name="q" defaultValue={sp.q} placeholder="Search" className="input w-56! bg-white" aria-label="Search" /></form>
        <Link href="/admin/products" className={`btn btn-sm ${!brand ? "btn-primary" : "btn-ghost bg-white"}`}>All</Link>
        {brands?.map((b) => <Link key={b.id} href={`?brand=${b.slug}`} className={`btn btn-sm ${brand?.id === b.id ? "btn-primary" : "btn-ghost bg-white"}`}>{b.name}</Link>)}
      </div>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Product</th><th>Brand</th><th>Category</th><th className="text-right">Variants</th><th className="text-right">Units</th><th>Shown on</th><th>Status</th></tr></thead>
          <tbody>{(data ?? []).map((p) => {
            const b = p.brand as unknown as { name: string }; const c = p.category as unknown as { name: string } | null;
            const units = p.variants.filter((v) => v.track_stock).reduce((n, v) => n + v.stock_on_hand, 0);
            return (
              <tr key={p.id}>
                <td><Link href={`/admin/products/${p.id}`} className="font-medium text-ocean">{p.name}</Link>{p.clearance && <span className="pill ml-2 bg-coral/10 text-coral">Clearance</span>}{p.special_order && <span className="pill ml-2 bg-navy/10">Special order</span>}</td>
                <td>{b?.name}</td><td>{c?.name}</td><td className="tnum text-right">{p.variants.length}</td><td className="tnum text-right">{units}</td>
                <td className="text-sm">{[p.show_retail && "Shop", p.show_trade && "Trade"].filter(Boolean).join(" + ") || "Hidden"}</td>
                <td className="capitalize">{p.status}</td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
    </>
  );
}
