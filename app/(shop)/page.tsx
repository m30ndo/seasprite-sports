import Link from "next/link";
import { getBrandsWithCounts, searchProducts, summarise } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { HeroVideo } from "@/components/hero-video";
import { getHero } from "@/lib/hero";
import { money } from "@/lib/format";
import { getT } from "@/lib/i18n/server";
import { HeroItem, HeroStagger, Reveal, StaggerGrid, StaggerItem, Lift } from "@/components/motion";
import { ArrowRight, BadgePoundSterling, MessagesSquare, Truck, Wrench } from "lucide-react";

export const revalidate = 60;

const FEATURED = ["ezzy-wave", "ezzy-flight-wing-v3", "mk-wave-cpw-mkii", "atan-hot-mistral-boot", "chinook-rdg-carbon-boom-135-185cm-24-5mm", "rrd-religion-y30-pack", "ezzy-zeta", "chinook-1-bolt-tendon-base-euro-pin"];

export default async function Home() {
  const [brandsAll, all, t, hero] = await Promise.all([getBrandsWithCounts(), searchProducts(""), getT(), getHero()]);
  const brands = brandsAll.filter((b) => b.productCount > 0);
  const picked = FEATURED.map((s) => all.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => !!p);
  const featured = [...picked, ...all.filter((p) => !picked.includes(p) && summarise(p).status === "in_stock" && summarise(p).from !== null)].slice(0, 9);
  const totalProducts = brands.reduce((n, b) => n + b.productCount, 0);
  const ticker = featured.concat(all.filter((p) => !featured.includes(p) && summarise(p).from !== null)).slice(0, 14);
  const words = (hero.heading || t("home.title")).split(" ");
  const last = words.pop();

  return (
    <>
      {/* ───────── HERO ───────── */}
      <section data-theme="dark" className="noise relative isolate flex min-h-[calc(100svh-101px)] flex-col overflow-hidden bg-[#020c18]">
        <HeroVideo video={hero.video_url} poster={hero.poster_url} overlay={hero.overlay} />
        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pb-36 pt-16">
          <HeroStagger>
            <HeroItem><p className="inline-flex items-center gap-2.5 text-sm font-semibold uppercase tracking-[.22em] text-accent"><span className="h-px w-10 bg-accent" aria-hidden />{t("home.eyebrow")}</p></HeroItem>
            <HeroItem>
              <h1 className="display-i mt-6 max-w-[12ch] text-[clamp(3.6rem,9vw,9.5rem)] text-ink [text-wrap:balance]">
                {words.join(" ")} <span className="bg-gradient-to-r from-accent via-ink to-sun bg-clip-text pr-4 text-transparent">{last}</span>
              </h1>
            </HeroItem>
            <HeroItem><p className="mt-8 max-w-xl text-lg leading-relaxed text-ink/80 md:text-xl [text-shadow:0_1px_12px_rgba(0,0,0,.4)]">{hero.subtext || t("home.intro")}</p></HeroItem>
            <HeroItem className="mt-10 flex flex-wrap items-center gap-4">
              <Link href={hero.cta1_href || "/brands/ezzy"} className="btn btn-sun group min-h-14 px-8 text-lg">{hero.cta1_label || t("home.shopEzzy")}<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden /></Link>
              <Link href={hero.cta2_href || "/trade"} className="btn btn-glass min-h-14 px-7 text-lg">{hero.cta2_label || t("home.tradePortal")}</Link>
            </HeroItem>
            <HeroItem>
              <dl className="mt-16 flex flex-wrap gap-x-14 gap-y-6">
                {[[totalProducts, t("ui.statProducts")], [brands.length, t("ui.statBrands")]].map(([n, l], i) => (
                  <div key={i}><dd className={`display-i tnum text-6xl ${i === 1 ? "text-sun" : "text-ink"}`}>{n}</dd><dt className="mt-1 text-sm uppercase tracking-[.14em] text-ink/70">{l}</dt></div>
                ))}
              </dl>
            </HeroItem>
          </HeroStagger>
        </div>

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

      {/* ───────── PERKS ───────── */}
      <section className="mx-auto grid max-w-7xl gap-px overflow-hidden px-5 pt-20 sm:grid-cols-3">
        {[[Truck, t("ui.perkShipping")], [BadgePoundSterling, t("ui.perkPrice")], [MessagesSquare, t("ui.perkRiders")]].map(([Icon, label], i) => {
          const I = Icon as typeof Truck;
          return (
            <Reveal key={i} delay={i * 0.06} className="flex items-center gap-4 border-ink/10 py-4 sm:border-l sm:px-8 sm:first:border-l-0 sm:first:pl-0">
              <I className="size-7 shrink-0 text-accent" aria-hidden /><span className="display text-2xl text-ink">{label as string}</span>
            </Reveal>
          );
        })}
      </section>

      {/* ───────── BRANDS (logo marquee) ───────── */}
      <section className="pt-20" aria-labelledby="brands-h">
        <div className="mx-auto flex max-w-7xl items-end justify-between gap-6 px-5">
          <h2 id="brands-h" className="text-sm font-semibold uppercase tracking-[.22em] text-accent">{t("home.ourBrands")}</h2>
        </div>
        <div className="logo-marquee group relative mt-6 overflow-hidden border-y border-line py-8 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <ul className="marquee-track flex w-max items-center gap-6 [animation-duration:40s] group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]">
            {[0, 1].flatMap((copy) => brands.map((b) => (
              <li key={`${copy}-${b.id}`} aria-hidden={copy === 1 || undefined}>
                <Link href={`/brands/${b.slug}`} tabIndex={copy === 1 ? -1 : undefined} aria-label={b.name}
                  className="flex h-20 w-48 items-center justify-center rounded-2xl px-6 transition hover:bg-ink/[.04] md:w-56">
                  {b.logo_url?.startsWith("http")
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={b.logo_url} alt="" loading="lazy" className="brand-logo max-h-12 w-auto max-w-full object-contain" />
                    : <span className="display-i whitespace-nowrap text-4xl text-navy/70 transition group-hover:text-navy/65 hover:text-navy!">{b.name}</span>}
                </Link>
              </li>
            )))}
          </ul>
        </div>
      </section>

      {/* ───────── FAVOURITES ───────── */}
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><p className="text-sm font-semibold uppercase tracking-[.22em] text-accent">{t("home.inShop")}</p><h2 className="display-i mt-3 text-[clamp(3.5rem,8vw,7.5rem)] text-ink">{t("home.favourites")}</h2></div>
          <Link href="/search" className="btn btn-ghost">{t("home.browseAll")}</Link>
        </div>
        <StaggerGrid className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p, i) => <StaggerItem key={p.id} className={i === 0 ? "sm:col-span-2 sm:row-span-2" : ""}><ProductCard p={p} big={i === 0} /></StaggerItem>)}
        </StaggerGrid>
      </section>

      {/* ───────── TRADE + REPAIR ───────── */}
      <section className="mx-auto mt-24 grid max-w-7xl gap-5 px-5 lg:grid-cols-12">
        <Reveal theme="dark" className="noise relative overflow-hidden rounded-[30px] bg-[radial-gradient(120%_120%_at_0%_0%,#0a4f96_0%,#03203e_55%,#021426_100%)] p-8 ring-1 ring-ink/10 md:p-14 lg:col-span-8">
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
        </Reveal>
        <Reveal className="flex flex-col justify-between rounded-[30px] bg-panel p-8 ring-1 ring-ink/10 md:p-10 lg:col-span-4" delay={0.08}>
          <span className="grid size-14 place-items-center rounded-2xl bg-accent/10 text-accent"><Wrench className="size-7" aria-hidden /></span>
          <div className="mt-10">
            <p className="text-sm font-semibold uppercase tracking-[.22em] text-accent">{t("home.repairEyebrow")}</p>
            <h2 className="display-i mt-3 text-6xl text-ink">SD Sails</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink/72">{t("home.repairText")}</p>
          </div>
        </Reveal>
      </section>
    </>
  );
}
