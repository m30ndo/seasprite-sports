import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { PageTitle } from "@/components/ui";
import { CatalogForm } from "../catalog-form";
import { catalogFormData } from "../data";
export default async function EditCatalog({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: c } = await supabaseAdmin().from("catalogs").select("*, catalog_brands(brand_id), catalog_products(product_id)").eq("id", id).maybeSingle();
  if (!c) notFound();
  const d = await catalogFormData();
  return <><PageTitle eyebrow="Catalogue" title={c.name} /><CatalogForm catalog={c} {...d}
    brandIds={new Set(c.catalog_brands.map((b: { brand_id: string }) => b.brand_id))} productIds={new Set(c.catalog_products.map((p: { product_id: string }) => p.product_id))} /></>;
}
