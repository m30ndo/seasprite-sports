import { supabaseAdmin } from "@/lib/supabase";
export async function catalogFormData() {
  const sb = supabaseAdmin();
  const [{ data: brands }, { data: products }] = await Promise.all([
    sb.from("brands").select("id, name").order("sort"),
    sb.from("products").select("id, name, brand:brands(name, sort)").eq("show_trade", true).neq("status", "archived").order("sort"),
  ]);
  return { brands: brands ?? [], products: (products ?? []).map((p) => ({ id: p.id, name: p.name, brand: (p.brand as unknown as { name: string }).name })) };
}
