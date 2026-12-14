import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrandPage } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { CardIn } from "@/components/motion";
import { Empty } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { brandTagline, categoryName } from "@/lib/i18n/content";

export const revalidate = 60;

export default async function BrandPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ c?: string }> }) {
  const { slug } = await params;
  const { c } = await searchParams;
  const data = await getBrandPage(slug);
  if (!data) notFound();
  const { brand, categories, products } = data;
  const t = await getT();
  const used = categories.filter((cat) => products.some((p) => p.category_id === cat.id));
  const active = used.find((cat) => cat.slug === c);
  const list = active ? products.filter((p) => p.category_id === active.id) : products;
  return (
    <>
    <section className="relative isolate overflow-hidden bg-deep text-white">
      <div className="grid-lines absolute inset-0 -z-10 [mask-image:radial-gradient(70%_90%_at_80%_0%,#000,transparent)]" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(50%_80%_at_90%_0%,#0a63c4_0,transparent_60%)]" aria-hidden />
      <span aria-hidden className="display outline-text pointer-events-none absolute -bottom-6 right-0 whitespace-nowrap text-[16vw] leading-none text-white/[.07]">{brand.name}</span>
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-14">
        <p className="eyebrow text-sun">{brandTagline(t.locale, brand.slug, brand.tagline)}</p>
        <h1 className="display mt-3 text-6xl md:text-8xl">{brand.name}</h1>
        <p className="mt-4 text-sm text-white/60">{t("home.productCount", { n: products.length }).replace(" →", "")}</p>
      </div>
    </section>
    <div className="mx-auto max-w-7xl px-5 py-10">
      {used.length > 1 && (
        <nav className="sticky top-[var(--hdr)] z-20 -mx-5 mb-8 flex gap-2 overflow-x-auto bg-white/85 px-5 py-3 backdrop-blur [scrollbar-width:none]" aria-label={brand.name}>
          <Link href={`/brands/${slug}`} aria-current={!active ? "page" : undefined} className="chip whitespace-nowrap">{t("brand.all")}</Link>
          {used.map((cat) => (
            <Link key={cat.id} href={`/brands/${slug}?c=${cat.slug}`} aria-current={active?.id === cat.id ? "page" : undefined} className="chip whitespace-nowrap">{categoryName(t.locale, cat.slug, cat.name)}</Link>
          ))}
        </nav>
      )}
      {list.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{list.map((p, i) => <CardIn key={p.id} index={i}><ProductCard p={p} brandName={brand.name} /></CardIn>)}</div>
      ) : <Empty>{t("brand.empty", { brand: brand.name })}</Empty>}
    </div>
    </>
  );
}
