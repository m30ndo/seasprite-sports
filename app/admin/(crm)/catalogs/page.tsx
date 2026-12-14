import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { AdminTitle, EmptyRow } from "@/components/admin-ui";
import { ArrowRight, BookOpenText, Building2, Package, Plus } from "lucide-react";

export default async function Catalogs() {
  const { data } = await supabaseAdmin().from("catalogs").select("id, name, description, catalog_brands(brand:brands(name, logo_url)), catalog_products(product_id), account_catalogs(account_id)").order("name");
  return (
    <>
      <AdminTitle title="Catalogues" icon={<BookOpenText className="size-6" aria-hidden />} sub="Bundles of brands and products. Each trade client, and their API key, sees only the catalogues you give them.">
        <Link href="/admin/catalogs/new" className="btn btn-primary btn-sm"><Plus className="size-4" aria-hidden />New catalogue</Link>
      </AdminTitle>
      {!data?.length && <div className="card"><EmptyRow icon={<BookOpenText className="size-6" aria-hidden />} title="No catalogues yet" text="Create one, then give it to trade accounts on their page." /></div>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{(data ?? []).map((c) => {
        const brands = c.catalog_brands.map((b) => b.brand as unknown as { name: string; logo_url: string | null });
        return (
          <Link key={c.id} href={`/admin/catalogs/${c.id}`} className="group card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-ocean/40 hover:shadow-[0_18px_40px_-24px_rgba(3,32,62,.45)]">
            <div className="relative bg-deep px-5 pt-5 pb-4 text-white">
              <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden />
              <p className="relative display text-2xl">{c.name}</p>
              <p className="relative mt-1 line-clamp-2 min-h-10 text-sm text-white/72">{c.description || "No description"}</p>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className="text-xs font-semibold tracking-[.12em] text-navy/70 uppercase">Brands</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {brands.length ? brands.map((b) => <span key={b.name} className="pill bg-foam">{b.name}</span>) : <span className="text-sm text-navy/70">None, products only</span>}
              </div>
              <div className="mt-auto flex items-center gap-5 pt-5 text-sm">
                <span className="inline-flex items-center gap-1.5"><Package className="size-4 text-ocean" aria-hidden /><b className="tnum">{c.catalog_products.length}</b> extra products</span>
                <span className="inline-flex items-center gap-1.5"><Building2 className="size-4 text-ocean" aria-hidden /><b className="tnum">{c.account_catalogs.length}</b> accounts</span>
                <ArrowRight className="ml-auto size-5 text-navy/40 transition group-hover:translate-x-1 group-hover:text-ocean" aria-hidden />
              </div>
            </div>
          </Link>
        );
      })}</div>
    </>
  );
}
