import { supabaseAdmin } from "@/lib/supabase";
import { AdminTitle } from "@/components/admin-ui";
import { Package } from "lucide-react";
import { ProductForm } from "../product-form";

export default async function NewProduct() {
  const sb = supabaseAdmin();
  const [{ data: brands }, { data: cats }] = await Promise.all([sb.from("brands").select("id, name").order("sort"), sb.from("categories").select("id, name, brand_id, brand:brands(name)").order("sort")]);
  return (<><AdminTitle icon={<Package className="size-6" aria-hidden />} sub="Products" title="New product" /><ProductForm brands={brands ?? []} categories={(cats ?? []).map((c) => ({ ...c, brand: (c.brand as unknown as { name: string }).name }))} /></>);
}
