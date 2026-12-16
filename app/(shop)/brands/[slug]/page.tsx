import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrandPage } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { CardIn } from "@/components/motion";
import { Empty } from "@/components/ui";
import { CategoryGlyph } from "@/components/art";
import { LayoutGrid } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { brandTagline, categoryName } from "@/lib/i18n/content";
import { brandKey, getPageHeader, hasMedia } from "@/lib/page-headers";
import { BannerButton, BannerMedia, bannerText } from "@/components/page-banner";
import { LefeetBatteries, LefeetBottom, LefeetTop } from "@/components/brand-stories/lefeet";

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
  // Header photo/video and text are set in Admin > Page headers (Ezzy's windsurf photo is the built-in default).
  const header = await getPageHeader(brandKey(brand.slug));
  const heroPhoto = hasMedia(header);
  const text = bannerText(header, { eyebrow: brandTagline(t.locale, brand.slug, brand.tagline) ?? "", heading: brand.name });
  return (
    <>
    <section data-theme="dark" className="relative isolate overflow-hidden bg-[#03203e] text-ink">
      {heroPhoto ? (
        <BannerMedia h={header} />
      ) : (
        <>
          {brand.hero_url?.startsWith("http") && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.hero_url} alt="" className="kenburns absolute inset-0 -z-20 h-full w-full object-cover opacity-45" />
          )}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-page via-page/80 to-page/20" aria-hidden />
        </>
      )}
      <div className="grid-lines absolute inset-0 -z-10 [mask-image:radial-gradient(70%_90%_at_80%_0%,#000,transparent)]" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(50%_80%_at_90%_0%,#0a63c4_0,transparent_60%)]" aria-hidden />
      <span aria-hidden className="display outline-text pointer-events-none absolute -bottom-6 right-0 whitespace-nowrap text-[16vw] leading-none text-ink/[.07]">{brand.name}</span>
      <div className={`mx-auto max-w-7xl px-5 ${heroPhoto ? "pb-24 pt-24 md:pb-32 md:pt-32" : "pb-16 pt-14"}`}>
        {text.eyebrow && <p className="hero-rise eyebrow text-sun">{text.eyebrow}</p>}
        <h1 className="display mt-3 text-6xl md:text-8xl"><span className="hero-word"><span>{text.heading}</span></span></h1>
        {text.subtext && <p style={{ ["--i" as string]: 2 }} className="hero-rise mt-5 max-w-2xl whitespace-pre-line text-lg text-ink/85">{text.subtext}</p>}
        <p style={{ ["--i" as string]: 3 }} className="hero-rise mt-4 text-sm text-ink/72">{t("home.productCount", { n: products.length }).replace(" →", "")}</p>
        <BannerButton h={header} />
      </div>
    </section>
    {slug === "lefeet" && <><LefeetTop products={products} /><LefeetBatteries /></>}
    <div className="mx-auto max-w-7xl px-5 py-10">
      {used.length > 1 && (
        <>
          <ul className="-mx-5 mb-6 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:overflow-visible lg:px-0" aria-label={t("header.collections")}>
            {[{ id: "all", slug: "", name: t("brand.all"), n: products.length }, ...used.map((cat) => ({ id: cat.id, slug: cat.slug, name: categoryName(t.locale, cat.slug, cat.name), n: products.filter((p) => p.category_id === cat.id).length }))].map((x) => {
              const on = x.slug ? active?.slug === x.slug : !active;
              return (
                <li key={x.id} className="w-36 shrink-0 snap-start lg:w-auto">
                  <Link href={x.slug ? `/brands/${slug}?c=${x.slug}` : `/brands/${slug}`} scroll={false} aria-current={on ? "page" : undefined}
                    className={`group relative flex h-full flex-col gap-3 overflow-hidden rounded-2xl border p-4 transition duration-300 hover:-translate-y-0.5 motion-reduce:transition-none ${on ? "border-accent bg-accent text-on-accent shadow-[0_18px_40px_-18px_rgba(58,209,255,.7)]" : "border-ink/10 bg-ink/[.03] text-ink hover:border-accent/50 hover:bg-accent/[.06]"}`}>
                    {x.slug ? <CategoryGlyph slug={x.slug} className={`size-11 ${on ? "text-on-accent" : "text-accent"}`} /> : <LayoutGrid className={`size-11 p-1.5 ${on ? "text-on-accent" : "text-accent"}`} strokeWidth={1.4} aria-hidden />}
                    <span className="font-[family-name:var(--font-display)] text-lg font-bold uppercase leading-tight tracking-wide">{x.name}</span>
                    <span className={`tnum absolute right-3 top-3 rounded-full px-2 py-0.5 text-xs font-bold ${on ? "bg-page/15 text-on-accent" : "bg-ink/[.06] text-ink/72"}`}>{x.n}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mb-8 flex items-baseline justify-between border-b border-ink/10 pb-4">
            <h2 className="display-i text-4xl text-ink md:text-5xl">{active ? categoryName(t.locale, active.slug, active.name) : t("brand.all")}</h2>
            <span className="tnum text-sm text-ink/70">{t("header.items", { n: list.length })}</span>
          </div>
        </>
      )}
      {list.length ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">{list.map((p, i) => <CardIn key={p.id} index={i}><ProductCard p={p} brandName={brand.name} /></CardIn>)}</div>
      ) : <Empty>{t("brand.empty", { brand: brand.name })}</Empty>}
    </div>
    {slug === "lefeet" && <LefeetBottom />}
    </>
  );
}
