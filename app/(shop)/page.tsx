import Link from "next/link";
import { getBrandsWithCounts, searchProducts, summarise } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { HeroVideo } from "@/components/hero-video";
import { getHero } from "@/lib/hero";
import { money } from "@/lib/format";
import { getT } from "@/lib/i18n/server";
import { CountUp, HeroItem, HeroStagger, ImageReveal, Reveal, Spotlight, StaggerGrid, StaggerItem, WordsReveal } from "@/components/motion";
import { getAllPageHeaders, brandKey } from "@/lib/page-headers";
import { brandTagline } from "@/lib/i18n/content";
import { ArrowRight, ArrowUpRight, Wrench } from "lucide-react";

export const revalidate = 60;

const FEATURED = ["ezzy-wave", "ezzy-flight-wing-v3", "mk-wave-cpw-mkii", "atan-hot-mistral-boot", "chinook-rdg-carbon-boom-135-185cm-24-5mm", "rrd-religion-y30-pack", "ezzy-zeta", "chinook-1-bolt-tendon-base-euro-pin"];

export default async function Home() {
  const [brandsAll, all, t, hero, headers] = await Promise.all([getBrandsWithCounts(), searchProducts(""), getT(), getHero(), getAllPageHeaders()]);
  const brands = brandsAll.filter((b) => b.productCount > 0);
  const picked = FEATURED.map((s) => all.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => !!p);
  const featured = [...picked, ...all.filter((p) => !picked.includes(p) && summarise(p).status === "in_stock" && summarise(p).from !== null)].slice(0, 9);
  const totalProducts = brands.reduce((n, b) => n + b.productCount, 0);
  const ticker = featured.concat(all.filter((p) => !featured.includes(p) && summarise(p).from !== null)).slice(0, 14);
  const words = (hero.heading || t("home.title")).split(" ");
  const tilePic = (b: (typeof brands)[number]) => {
    const h = headers[brandKey(b.slug)];
    const pic = h?.image_url || b.hero_url || "";
    return pic.startsWith("http") || pic.startsWith("/") ? pic : "";
  };

  return (
    <>
      {/* ───────── HERO ───────── */}
      <section data-theme="dark" className="noise relative isolate flex min-h-[calc(100svh-104px)] flex-col overflow-hidden bg-[#020c18]">
        <HeroVideo video={hero.video_url} poster={hero.poster_url} overlay={hero.overlay} />
        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pb-36 pt-16">
          <HeroStagger>
            <HeroItem><p className="inline-flex items-center gap-2.5 text-sm font-semibold uppercase tracking-[.22em] text-accent"><span className="h-px w-10 bg-accent" aria-hidden />{t("home.eyebrow")}</p></HeroItem>
            <HeroItem>
              <h1 className="display-i mt-6 max-w-[12ch] text-[clamp(3.6rem,9vw,9.5rem)] text-ink">
                <span className="sr-only">{words.join(" ")}</span>
                {words.map((w, i) => (
                  <span key={i} aria-hidden className="hero-word"><span style={{ ["--w" as string]: i }} className={i === words.length - 1 ? "text-shimmer pr-3" : ""}>{w}</span>{" "}</span>
                ))}
              </h1>
            </HeroItem>
            <HeroItem><p className="mt-8 max-w-xl text-lg leading-relaxed text-ink/80 md:text-xl [text-shadow:0_1px_12px_rgba(0,0,0,.4)]">{hero.subtext || t("home.intro")}</p></HeroItem>
            <HeroItem className="mt-10 flex flex-wrap items-center gap-4">
              <Link href={hero.cta2_href || "/trade"} className="btn btn-sun group min-h-14 px-8 text-lg">{hero.cta2_label || t("home.tradePortal")}<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden /></Link>
            </HeroItem>
            <HeroItem>
              <dl className="mt-16 flex flex-wrap gap-x-14 gap-y-6">
                {[[totalProducts, t("ui.statProducts")], [brands.length, t("ui.statBrands")]].map(([n, l], i) => (
                  <div key={i}><dd className={`display-i tnum text-6xl ${i === 1 ? "text-sun" : "text-ink"}`}><CountUp to={Number(n)} /></dd><dt className="mt-1 text-sm uppercase tracking-[.14em] text-ink/70">{l}</dt></div>
                ))}
              </dl>
            </HeroItem>
          </HeroStagger>
        </div>

        <a href="#brands" aria-hidden tabIndex={-1} className="hero-rise absolute bottom-28 right-6 hidden flex-col items-center gap-3 [--i:6] md:flex md:right-10"><span className="scroll-cue" /></a>

        {/* live stock ticker */}
        <div className="relative z-10 border-y border-ink/10 bg-page/70 backdrop-blur">
          <div className="flex items-center">
            <p className="z-10 flex shrink-0 items-center gap-2.5 bg-page px-5 py-4 text-sm font-bold uppercase tracking-[.16em] text-ink">{t("home.inShop")}</p>
            <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
              <ul className="marquee-track flex w-max gap-10 py-4 pr-10">
                {[...ticker, ...ticker].map((p, i) => (
                  <li key={i} className="flex items-center gap-3 whitespace-nowrap text-sm">
                    <Link href={`/products/${p.slug}`} className="font-semibold text-ink hover:text-accent">{p.name}</Link>
                    <span className="tnum text-xs font-bold text-accent">{money(summarise(p).from!)}</span>
                    <span className="text-accent/60" aria-hidden>✦</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── BRANDS ───────── */}
      <section id="brands" className="mx-auto max-w-7xl scroll-mt-24 px-5 pt-24" aria-labelledby="brands-h">
        <p className="sec-index"><b>01</b><i aria-hidden /><span id="brands-h">{t("home.ourBrands")}</span></p>
        <StaggerGrid className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((b, i) => {
            const pic = tilePic(b);
            return (
              <StaggerItem key={b.id} className={i === 0 ? "sm:col-span-2 lg:row-span-2" : ""}>
                <Link href={`/brands/${b.slug}`} className={`brand-tile group flex h-full flex-col justify-between p-7 ${i === 0 ? "min-h-[22rem] lg:min-h-[32rem] lg:p-10" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {pic ? <img src={pic} alt="" loading="lazy" className="bt-bg" /> : <span aria-hidden className="grid-lines absolute inset-0 -z-[1] [mask-image:radial-gradient(90%_90%_at_100%_0%,#000,transparent)]" />}
                  <div className="flex items-start justify-between gap-4">
                    {b.logo_url?.startsWith("http")
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <span className={`bt-logo ${i === 0 ? "max-w-[60%]" : "max-w-[70%]"}`}><img src={b.logo_url} alt="" loading="lazy" className={i === 0 ? "max-h-14" : "max-h-8"} /></span>
                      : <span />}
                    <span className="bt-arrow grid size-11 shrink-0 place-items-center rounded-full bg-white/10 backdrop-blur"><ArrowUpRight className="size-5" aria-hidden /></span>
                  </div>
                  <div className="mt-10">
                    <h3 className={`display-i ${i === 0 ? "text-6xl md:text-8xl" : "text-4xl"}`}>{b.name}</h3>
                    {brandTagline(t.locale, b.slug, b.tagline) && <p className="mt-2 max-w-sm text-sm text-white/75">{brandTagline(t.locale, b.slug, b.tagline)}</p>}
                    <p className="mt-4 text-xs font-bold uppercase tracking-[.2em] text-surf">{t("home.productCount", { n: b.productCount })}</p>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* ───────── FAVOURITES ───────── */}
      <section id="favourites" className="mx-auto max-w-7xl scroll-mt-24 px-5 pt-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><p className="sec-index"><b>02</b><i aria-hidden />{t("home.inShop")}</p><WordsReveal text={t("home.favourites")} className="display-i mt-4 text-[clamp(3.5rem,8vw,7.5rem)] text-ink" /></div>
          <Link href="/search" className="btn btn-ghost">{t("home.browseAll")}</Link>
        </div>
        <StaggerGrid className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
          {featured.map((p, i) => <StaggerItem key={p.id} className={i === 0 ? "col-span-2 sm:row-span-2" : ""}><ProductCard p={p} big={i === 0} /></StaggerItem>)}
        </StaggerGrid>
      </section>

      {/* ───────── TRADE + REPAIR ───────── */}
      <section className="mx-auto mt-32 max-w-7xl px-5">
        <p className="sec-index mb-8"><b>03</b><i aria-hidden />{t("header.trade")}</p>
      </section>
      <section className="mx-auto grid max-w-7xl gap-5 px-5 lg:grid-cols-12">
        <Spotlight theme="dark" className="noise relative overflow-hidden rounded-[30px] bg-[radial-gradient(120%_120%_at_0%_0%,#0a4f96_0%,#03203e_55%,#021426_100%)] p-8 ring-1 ring-ink/10 md:p-14 lg:col-span-8">
          <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(80%_80%_at_100%_0%,#000,transparent)]" aria-hidden />
          <div className="relative grid gap-12 md:grid-cols-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[.22em] text-sun">{t("home.tradeEyebrow")}</p>
              <h2 className="display-i mt-4 text-6xl text-ink">{t("home.tradeTitle")}</h2>
              <p className="mt-5 text-ink/65">{t("home.tradeText")}</p>
              <div className="mt-9 flex flex-wrap gap-3"><Link href="/trade/apply" className="btn btn-sun">{t("home.applyTrade")}</Link><Link href="/trade/api" className="btn btn-glass">{t("home.apiDocs")}</Link></div>
            </div>
            <div className="self-end rounded-2xl border border-ink/10 bg-black/40 p-5 font-mono text-[13px] leading-relaxed text-ink/80 shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)]">
              <p className="mb-4 flex gap-1.5" aria-hidden><span className="size-3 rounded-full bg-coral/80" /><span className="size-3 rounded-full bg-sun/80" /><span className="size-3 rounded-full bg-kelp/80" /></p>
              <p className="text-ink/65"># {t("ui.apiTitle")}</p>
              <p><span className="text-sun">GET</span> /api/v1/stock?brand=ezzy</p>
              <p className="mt-3 text-ink/65">{"{"}</p>
              <p className="pl-4">&quot;sku&quot;: <span className="text-accent">&quot;EZ-WAVE-4.7-GREEN&quot;</span>,</p>
              <p className="pl-4">&quot;status&quot;: <span className="text-kelp">&quot;in_stock&quot;</span>,</p>
              <p className="pl-4">&quot;price_ex_vat&quot;: <span className="text-sun">{money(42694)}</span></p>
              <p className="text-ink/65">{"}"}</p>
            </div>
          </div>
        </Spotlight>
        <Reveal theme="dark" className="relative flex flex-col justify-between overflow-hidden rounded-[30px] bg-[#03203e] p-8 text-white ring-1 ring-ink/10 md:p-10 lg:col-span-4" delay={0.08}>
          <ImageReveal src="/sd-sails.webp" className="absolute inset-0" imgClassName="object-top opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#03203e] via-[#03203e]/70 to-transparent" />
          <span className="relative grid size-14 place-items-center rounded-2xl bg-white/10 text-surf"><Wrench className="size-7" aria-hidden /></span>
          <div className="relative mt-10">
            <p className="text-sm font-semibold uppercase tracking-[.22em] text-surf">{t("home.repairEyebrow")}</p>
            <h2 className="display-i mt-3 text-6xl text-white">SD Sails</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/85">{t("home.repairText")}</p>
          </div>
        </Reveal>
      </section>
    </>
  );
}
