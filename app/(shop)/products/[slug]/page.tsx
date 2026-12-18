import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/catalog";
import { tradePricesForProduct } from "@/lib/trade";
import { VariantPicker } from "./variant-picker";
import { Gallery } from "./gallery";
import { stockStatus } from "@/lib/stock";
import { getT } from "@/lib/i18n/server";
import { categoryName, productDescription } from "@/lib/i18n/content";
import { ProductArt } from "@/components/art";
import { ProductDetails } from "@/components/product-details";
import { productDetails } from "@/lib/product-details";
import { ArrowRight, BadgePoundSterling, BriefcaseBusiness, ChevronRight, Phone, Truck } from "lucide-react";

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
  const details = productDetails(p.slug);
  // Gallery photos when set (own copies), otherwise the single main photo.
  const photos = (p.images?.length ? p.images : [p.image_url]).filter((u, n, a): u is string => !!u && (u.startsWith("http") || u.startsWith("/")) && a.indexOf(u) === n);
  const trade = await tradePricesForProduct(p.id, p.variants.map((v) => v.id));
  const variants = p.variants.map((v) => ({
    id: v.id, sku: v.sku, title: v.title, options: v.options, rrp_pence: v.rrp_pence, was_pence: v.was_pence ?? null, status: stockStatus(v),
    trade_pence: trade ? trade[v.id] ?? null : undefined,
    due: v.due_date ?? v.due_note,
  }));
  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:py-12">
      <nav className="mb-8 flex flex-wrap items-center gap-1.5 text-sm text-navy/70" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ocean">{t("common.home")}</Link><ChevronRight className="size-3.5" aria-hidden />
        <Link href={`/brands/${p.brand!.slug}`} className="hover:text-ocean">{p.brand!.name}</Link>
        {p.category && <><ChevronRight className="size-3.5" aria-hidden /><Link href={`/brands/${p.brand!.slug}?c=${p.category.slug}`} className="hover:text-ocean">{categoryName(t.locale, p.category.slug, p.category.name)}</Link></>}
      </nav>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          {photos.length > 0
            ? <Gallery images={photos} alt={p.name} photoLabel={t("product.photo", { n: "{n}" })} badge={p.clearance && <span className="pill absolute left-5 top-5 bg-[#b8322a] text-white">{t("common.clearance")}</span>} />
            : <div className="sticky top-24 aspect-square overflow-hidden rounded-[28px] border border-line">
                <ProductArt brandSlug={p.brand!.slug} brandName={p.brand!.name} categorySlug={p.category?.slug} size="hero" />
                {p.clearance && <span className="pill absolute left-5 top-5 bg-[#b8322a] text-white">{t("common.clearance")}</span>}
              </div>}
        </div>
        <div className="lg:col-span-5">
          <Link href={`/brands/${p.brand!.slug}`} className="eyebrow inline-flex items-center gap-1.5 text-ocean hover:underline">{p.brand!.name}{p.category && <span className="text-navy/65">· {categoryName(t.locale, p.category.slug, p.category.name)}</span>}</Link>
          <h1 className="display mt-3 text-4xl [text-wrap:balance] md:text-[3.4rem]">{p.name}</h1>
          {description && <p className="mt-5 max-w-prose whitespace-pre-line leading-relaxed text-navy/70">{description}</p>}
          <VariantPicker product={{ name: p.name, slug: p.slug, optionNames: p.option_names, specialOrder: p.special_order }} variants={variants} />
          <ul className="mt-8 grid gap-3 rounded-2xl bg-foam p-5 text-sm">
            <li className="flex items-center gap-3"><Truck className="size-5 text-ocean" aria-hidden />{t("product.perkShipping").replace(/^✓\s*/, "")}</li>
            <li className="flex items-center gap-3"><BadgePoundSterling className="size-5 text-ocean" aria-hidden />{t("product.perkPrice").replace(/^✓\s*/, "")}</li>
            <li className="flex items-center gap-3"><Phone className="size-5 text-ocean" aria-hidden />{t("product.perkAdvice").replace(/^✓\s*/, "")}</li>
          </ul>
          <Link href="/signin?next=/trade/catalog" className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-line px-5 py-4 text-sm font-semibold transition hover:border-ocean hover:text-ocean">
            <span className="inline-flex items-center gap-3"><BriefcaseBusiness className="size-5" aria-hidden />{t("ui.tradeLogin")}</span><ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
      {details.length > 0 && (
        <ProductDetails blocks={details} name={p.name} labels={{ title: t("product.detailsTitle"), specs: t("product.specs"), video: t("product.video") }} />
      )}
    </div>
  );
}
