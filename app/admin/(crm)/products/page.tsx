import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { AdminTitle, EmptyRow, Pager, SearchField, Segmented, TableCard, Thumb, Toolbar } from "@/components/admin-ui";
import { ImageOff, Package, Plus } from "lucide-react";

const PER = 40;
type Search = { q?: string; brand?: string; show?: string; page?: string };

export default async function Products({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const sb = supabaseAdmin();
  const [{ data: brands }, { data: all }] = await Promise.all([
    sb.from("brands").select("id, slug, name").order("sort"),
    sb.from("products").select("id, name, slug, status, image_url, show_retail, show_trade, clearance, special_order, brand_id, brand:brands(name), category:categories(name, slug), variants(stock_on_hand, track_stock, rrp_pence)").order("sort"),
  ]);
  const brand = brands?.find((b) => b.slug === sp.brand);
  let rows = all ?? [];
  if (brand) rows = rows.filter((p) => p.brand_id === brand.id);
  if (sp.q) { const q = sp.q.toLowerCase(); rows = rows.filter((p) => p.name.toLowerCase().includes(q)); }
  const noPhoto = rows.filter((p) => !p.image_url || p.image_url === "none").length;
  if (sp.show === "nophoto") rows = rows.filter((p) => !p.image_url || p.image_url === "none");
  if (sp.show === "hidden") rows = rows.filter((p) => !p.show_retail && !p.show_trade || p.status !== "active");
  const pages = Math.max(1, Math.ceil(rows.length / PER));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const shown = rows.slice((page - 1) * PER, page * PER);
  const count = new Map<string, number>();
  (all ?? []).forEach((p) => count.set(p.brand_id, (count.get(p.brand_id) ?? 0) + 1));
  const qs = (patch: Partial<Search>) => "?" + new URLSearchParams(Object.entries({ ...sp, page: undefined, ...patch }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <AdminTitle title="Products" icon={<Package className="size-6" aria-hidden />} sub={`${all?.length ?? 0} products across ${brands?.length ?? 0} brands`}>
        <Link href="/admin/products/new" className="btn btn-primary btn-sm"><Plus className="size-4" aria-hidden />New product</Link>
      </AdminTitle>
      <Toolbar>
        <SearchField value={sp.q} placeholder="Search products" hidden={{ brand: sp.brand, show: sp.show }} />
        <Segmented label="Show" options={[
          { href: qs({ show: undefined }), label: "All", on: !sp.show },
          { href: qs({ show: "nophoto" }), label: "No photo", on: sp.show === "nophoto", count: noPhoto },
          { href: qs({ show: "hidden" }), label: "Hidden", on: sp.show === "hidden" },
        ]} />
      </Toolbar>
      <div className="mb-4">
        <Segmented label="Brand" options={[{ href: qs({ brand: undefined }), label: "All brands", on: !brand, count: all?.length ?? 0 },
          ...(brands ?? []).map((b) => ({ href: qs({ brand: b.slug }), label: b.name, on: brand?.id === b.id, count: count.get(b.id) ?? 0 }))]} />
      </div>
      <TableCard
        empty={!shown.length && <EmptyRow icon={<Package className="size-6" aria-hidden />} title="No products match" text="Try another search or brand." />}
        footer={<Pager page={page} pages={pages} total={rows.length} per={PER} href={(n) => qs({ page: String(n) })} />}>
        <table className="table">
          <thead><tr><th>Product</th><th>Category</th><th className="text-right">Options</th><th className="text-right">Units</th><th className="text-right">From (RRP)</th><th>Shown on</th></tr></thead>
          <tbody>{shown.map((p) => {
            const b = p.brand as unknown as { name: string } | null; const c = p.category as unknown as { name: string; slug: string } | null;
            const units = p.variants.filter((v) => v.track_stock).reduce((n, v) => n + Math.max(0, v.stock_on_hand), 0);
            const from = Math.min(...p.variants.map((v) => v.rrp_pence ?? Infinity));
            const live = p.status === "active";
            return (
              <tr key={p.id}>
                <td>
                  <Link href={`/admin/products/${p.id}`} className="group flex items-center gap-3">
                    <Thumb src={p.image_url} category={c?.slug} />
                    <span className="min-w-0">
                      <span className="block font-semibold group-hover:text-ocean">{p.name}</span>
                      <span className="flex flex-wrap items-center gap-1.5 text-xs text-navy/70">{b?.name}
                        {(!p.image_url || p.image_url === "none") && <span className="inline-flex items-center gap-1 text-sun-ink"><ImageOff className="size-3" aria-hidden />No photo</span>}
                        {p.clearance && <span className="pill bg-coral/10 py-0! text-[11px]! text-coral">Clearance</span>}
                        {p.special_order && <span className="pill bg-navy/8 py-0! text-[11px]!">Special order</span>}
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="text-sm text-navy/80">{c?.name}</td>
                <td className="tnum text-right">{p.variants.length}</td>
                <td className={`tnum text-right font-semibold ${units === 0 ? "text-coral" : ""}`}>{units}</td>
                <td className="tnum text-right">{Number.isFinite(from) ? `£${(from / 100).toFixed(2)}` : "–"}</td>
                <td>
                  {!live ? <span className="pill bg-navy/8 capitalize text-navy/75">{p.status}</span>
                    : <span className="flex gap-1">
                      <span className={`pill ${p.show_retail ? "bg-ocean/10 text-ocean" : "bg-navy/5 text-navy/65 line-through"}`}>Shop</span>
                      <span className={`pill ${p.show_trade ? "bg-navy text-white" : "bg-navy/5 text-navy/65 line-through"}`}>Trade</span>
                    </span>}
                </td>
              </tr>
            );
          })}</tbody>
        </table>
      </TableCard>
    </>
  );
}
