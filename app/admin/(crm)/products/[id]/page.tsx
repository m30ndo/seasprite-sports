import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { StockPill } from "@/components/ui";
import { retailBuyable, stockStatus } from "@/lib/stock";
import { AdminTitle, Thumb } from "@/components/admin-ui";
import { ArrowLeft, Eye, EyeOff, ExternalLink } from "lucide-react";
import { saveVariant } from "@/app/admin/actions";
import { ProductForm } from "../product-form";

type V = { id: string; sku: string; title: string; options: Record<string, string>; rrp_pence: number | null; was_pence: number | null; trade_pence: number | null; dealer_pence: number | null; track_stock: boolean; availability: string; stock_on_hand: number; stock_due: number; due_note: string | null; due_date: string | null; active: boolean; sort: number };
const pounds = (p: number | null) => (p === null ? "" : (p / 100).toFixed(2));

function VariantRow({ productId, names, v }: { productId: string; names: string[]; v?: V }) {
  return (
    <form action={saveVariant.bind(null, productId, v?.id ?? null)} className="grid grid-cols-2 items-end gap-2 border-b border-mist py-3 text-sm xl:grid-cols-[repeat(17,minmax(0,1fr))]">
      {names.map((n) => <div key={n} className="xl:col-span-2"><label className="label">{n}</label><input name={`opt_${n}`} defaultValue={v?.options[n]} className="input py-1!" /></div>)}
      <div className="xl:col-span-2"><label className="label">SKU</label><input name="sku" defaultValue={v?.sku} required className="input py-1!" /></div>
      <div><label className="label">Dealer £</label><input name="dealer" defaultValue={pounds(v?.dealer_pence ?? null)} className="input px-1.5! py-1!" /></div>
      <div><label className="label">Trade £</label><input name="trade" defaultValue={pounds(v?.trade_pence ?? null)} className="input px-1.5! py-1!" /></div>
      <div><label className="label">RRP £</label><input name="rrp" defaultValue={pounds(v?.rrp_pence ?? null)} className="input px-1.5! py-1!" /></div>
      <div><label className="label" title="Clearance: the old price, shown crossed out next to the RRP">Was £</label><input name="was" defaultValue={pounds(v?.was_pence ?? null)} className="input px-1.5! py-1!" /></div>
      <div className="xl:col-span-2"><label className="label">When not counted</label><select name="availability" defaultValue={v?.availability ?? "in_stock"} className="input px-1! py-1!"><option value="in_stock">In stock</option><option value="out_of_stock">Out of stock</option><option value="special_order">Special order</option><option value="on_request">On request</option></select></div>
      <div className="xl:col-span-2"><label className="label">Due note</label><input name="due_note" defaultValue={v?.due_note ?? ""} className="input py-1!" /></div>
      {!v && <div><label className="label">Opening stock</label><input name="on_hand" type="number" className="input py-1!" /></div>}
      <div className="flex flex-col gap-1 text-xs"><label className="flex gap-1"><input type="checkbox" name="track_stock" defaultChecked={v?.track_stock ?? true} /> Count</label><label className="flex gap-1"><input type="checkbox" name="active" defaultChecked={v?.active ?? true} /> Active</label></div>
      <div className="flex items-center gap-2 xl:col-span-2">{v?.track_stock && <StockPill status={stockStatus(v as never)}>{v.track_stock ? `${v.stock_on_hand}` : undefined}</StockPill>}<button className="btn btn-ghost btn-sm">{v ? "Save" : "Add"}</button></div>
    </form>
  );
}

export default async function ProductAdmin({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = supabaseAdmin();
  const [{ data: p }, { data: brands }, { data: cats }] = await Promise.all([
    sb.from("products").select("*, variants(*)").eq("id", id).maybeSingle(),
    sb.from("brands").select("id, name").order("sort"),
    sb.from("categories").select("id, name, brand_id, brand:brands(name)").order("sort"),
  ]);
  if (!p) notFound();
  const variants = (p.variants as V[]).sort((a, b) => a.sort - b.sort);
  const onShop = p.show_retail && p.status === "active" ? variants.filter((v) => v.active && retailBuyable(stockStatus(v as never))).length : 0;
  return (
    <>
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy/70 hover:text-ocean"><ArrowLeft className="size-4" aria-hidden />All products</Link>
      <AdminTitle title={p.name} icon={<Thumb src={p.image_url} size="size-12" />} sub={`${variants.length} options`}>
        {onShop > 0 && <Link href={`/products/${p.slug}`} className="btn btn-ghost btn-sm bg-white">View in shop<ExternalLink className="size-3.5" aria-hidden /></Link>}
      </AdminTitle>
      <p className={`mb-6 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${onShop ? "bg-kelp/10 text-kelp" : "bg-sun/15 text-sun-ink"}`}>
        {onShop ? <Eye className="size-4" aria-hidden /> : <EyeOff className="size-4" aria-hidden />}
        {!p.show_retail || p.status !== "active" ? "Not shown in the shop (turned off below)." : onShop ? `${onShop} of ${variants.length} options show in the shop. Out of stock, due-in and call-to-check options are hidden.` : "Hidden from the shop: no option is in stock or on special order right now."}
      </p>
      <ProductForm product={p} brands={brands ?? []} categories={(cats ?? []).map((c) => ({ ...c, brand: (c.brand as unknown as { name: string }).name }))} />
      <section className="card mt-6 p-6">
        <h2 className="font-bold">Variants, prices and stock</h2>
        <p className="mt-1 text-sm text-navy/70">Dealer and trade are ex VAT; RRP includes VAT. Change counted stock on the <Link href={`/admin/stock?q=${encodeURIComponent(p.name)}`} className="text-ocean">Stock page</Link> so every change is logged.</p>
        {variants.map((v) => <VariantRow key={v.id} productId={p.id} names={p.option_names} v={v} />)}
        <p className="mt-6 text-sm font-semibold">Add a variant</p>
        <VariantRow productId={p.id} names={p.option_names} />
      </section>
    </>
  );
}
