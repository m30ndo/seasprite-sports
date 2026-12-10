import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { PageTitle } from "@/components/ui";

export default async function Catalogs() {
  const { data } = await supabaseAdmin().from("catalogs").select("id, name, description, catalog_brands(brand:brands(name)), catalog_products(product_id), account_catalogs(account_id)").order("name");
  return (
    <>
      <PageTitle eyebrow="What each trade client (and their API key) can see" title="Catalogues"><Link href="/admin/catalogs/new" className="btn btn-primary btn-sm">New catalogue</Link></PageTitle>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{(data ?? []).map((c) => (
        <Link key={c.id} href={`/admin/catalogs/${c.id}`} className="card bg-white p-5 hover:border-ocean">
          <p className="text-lg font-bold">{c.name}</p>
          <p className="text-sm text-navy/60">{c.description}</p>
          <p className="mt-3 text-sm">Brands: {c.catalog_brands.map((b) => (b.brand as unknown as { name: string }).name).join(", ") || "none"}</p>
          <p className="text-sm">Extra products: {c.catalog_products.length} · Accounts: {c.account_catalogs.length}</p>
        </Link>
      ))}</div>
    </>
  );
}
