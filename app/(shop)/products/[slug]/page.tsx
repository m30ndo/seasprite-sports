import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/catalog";
import { VariantPicker } from "./variant-picker";
import { stockStatus } from "@/lib/stock";
import { getT } from "@/lib/i18n/server";
import { categoryName, productDescription } from "@/lib/i18n/content";

export const revalidate = 30;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  const t = await getT();
  return p ? { title: p.name, description: productDescription(t.locale, p.slug, p.description) ?? undefined } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const t = await getT();
  const description = productDescription(t.locale, p.slug, p.description);
  const variants = p.variants.map((v) => ({
    id: v.id, sku: v.sku, title: v.title, options: v.options, rrp_pence: v.rrp_pence, status: stockStatus(v),
    on_hand: v.track_stock ? v.stock_on_hand : null, due_qty: v.stock_due, due: v.due_date ?? v.due_note,
  }));
  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <nav className="mb-6 text-sm text-navy/60">
        <Link href="/" className="hover:text-ocean">{t("common.home")}</Link> / <Link href={`/brands/${p.brand!.slug}`} className="hover:text-ocean">{p.brand!.name}</Link>
        {p.category && <> / <Link href={`/brands/${p.brand!.slug}?c=${p.category.slug}`} className="hover:text-ocean">{categoryName(t.locale, p.category.slug, p.category.name)}</Link></>}
      </nav>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="card grid aspect-square place-items-center bg-gradient-to-br from-foam to-mist">
          {p.image_url
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={p.image_url} alt={p.name} className="h-full w-full rounded-[14px] object-cover" />
            : <span className="display px-10 text-center text-4xl text-ocean/20">{p.name}</span>}
        </div>
        <div>
          <p className="eyebrow text-ocean">{p.brand!.name}</p>
          <h1 className="display mt-2 text-4xl md:text-5xl">{p.name}</h1>
          {description && <p className="mt-4 max-w-prose text-navy/75">{description}</p>}
          <VariantPicker product={{ name: p.name, slug: p.slug, optionNames: p.option_names, specialOrder: p.special_order }} variants={variants} />
          <ul className="mt-8 space-y-2 border-t border-line pt-6 text-sm text-navy/70">
            <li>{t("product.perkShipping")}</li>
            <li>{t("product.perkPrice")}</li>
            <li>{t("product.perkAdvice")}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
