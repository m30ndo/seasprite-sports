import Link from "next/link";
import { getBrandsWithCounts, getStockStats, searchProducts, summarise } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { ProductArt } from "@/components/art";
import { StockPill } from "@/components/ui";
import { money } from "@/lib/format";
import { getT } from "@/lib/i18n/server";
import { brandTagline } from "@/lib/i18n/content";
import { HeroGlow, HeroItem, HeroStagger, Reveal, StaggerGrid, StaggerItem, Lift } from "@/components/motion";
import { ArrowRight, ArrowUpRight, BadgePoundSterling, MessagesSquare, Truck, Wrench } from "lucide-react";

export const revalidate = 60;

const FEATURED = ["ezzy-wave", "ezzy-flight-wing-v3", "mk-wave-cpw-mkii", "atan-hot-mistral-boot", "chinook-rdg-carbon-boom-135-185cm-24-5mm", "rrd-religion-y30-pack", "ezzy-zeta", "chinook-1-bolt-tendon-base-euro-pin"];

function Waves() {
  // Three slow, looping wave bands. Each path is two periods wide and slides by one period.
  const d = "M0 40 C 180 10 360 70 540 40 S 900 10 1080 40 S 1440 70 1620 40 S 1980 10 2160 40 S 2520 70 2700 40 S 3060 10 3240 40 V120 H0Z";
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 overflow-hidden" aria-hidden>
      {[{ o: 0.06, d: "38s", y: 0 }, { o: 0.1, d: "26s", y: 18 }, { o: 1, d: "52s", y: 40 }].map((w, i) => (
        <svg key={i} className="wave-layer absolute bottom-0 left-0 h-full w-[200%]" style={{ ["--d" as string]: w.d, transform: `translateY(${w.y}px)` }} viewBox="0 0 3240 120" preserveAspectRatio="none">
          <path d={d} fill={i === 2 ? "#fff" : `rgba(255,255,255,${w.o})`} />
        </svg>
      ))}
    </div>
  );
}

export default async function Home() {
  const [brandsAll, all, stats, t] = await Promise.all([getBrandsWithCounts(), searchProducts(""), getStockStats(), getT()]);
  const brands = brandsAll.filter((b) => b.productCount > 0);
  const rest = (brands.length - 4) % 4;
  const spanFor = (i: number) => i === 0 ? "sm:col-span-2 sm:row-span-2" : i === 1 ? "sm:col-span-2" : i >= 4 && ((rest === 3 && i === brands.length - 1) || (rest === 2 && i >= brands.length - 2)) ? "sm:col-span-2" : i >= 4 && rest === 1 && i === brands.length - 1 ? "sm:col-span-2 lg:col-span-4" : "";
  const picked = FEATURED.map((s) => all.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => !!p);
  const featured = [...picked, ...all.filter((p) => !picked.includes(p) && summarise(p).status === "in_stock" && summarise(p).from !== null)].slice(0, 8);
  const live = featured.slice(0, 3);
  const totalProducts = brands.reduce((n, b) => n + b.productCount, 0);
  const onHand = (p: (typeof featured)[number]) => p.variants.reduce((n, v) => n + (v.track_stock ? v.stock_on_hand : 0), 0);

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-deep text-white">
        <HeroGlow className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_85%_10%,#0a63c4_0,transparent_60%),radial-gradient(50%_60%_at_0%_100%,#0e1b4d_0,transparent_60%)]" />
        <div className="grid-lines absolute inset-0 -z-10 [mask-image:radial-gradient(70%_60%_at_70%_30%,#000,transparent)]" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-40 pt-16 md:pt-24 lg:grid-cols-12">
          <HeroStagger className="lg:col-span-7">
            <HeroItem><p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[.14em] text-sun backdrop-blur">{t("home.eyebrow")}</p></HeroItem>
            <HeroItem><h1 className="display mt-6 text-[clamp(2.8rem,7.2vw,6.2rem)] [text-wrap:balance]">{t("home.title")}</h1></HeroItem>
            <HeroItem><p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{t("home.intro")}</p></HeroItem>
            <HeroItem className="mt-9 flex flex-wrap gap-3">
              <Link href="/brands/ezzy" className="btn btn-sun group">{t("home.shopEzzy")}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></Link>
              <Link href="/trade" className="btn btn-glass">{t("home.tradePortal")}</Link>
            </HeroItem>
            <HeroItem>
              <dl className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-6">
                <div><dt className="text-xs text-white/55">{t("ui.statProducts")}</dt><dd className="tnum display mt-1 text-3xl">{totalProducts}</dd></div>
                <div><dt className="text-xs text-white/55">{t("ui.statBrands")}</dt><dd className="tnum display mt-1 text-3xl">{brands.length}</dd></div>
                <div><dt className="text-xs text-white/55">{t("ui.statInStock")}</dt><dd className="tnum display mt-1 text-3xl text-sun">{stats.linesInStock}</dd></div>
              </dl>
            </HeroItem>
          </HeroStagger>

          {/* Live stock panel */}
          <HeroItem className="lg:col-span-5" style={{ ["--i" as string]: 3 }}>
            <div className="rounded-[26px] border border-white/12 bg-white/[.06] p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)] backdrop-blur-xl">
              <div className="flex items-center justify-between px-3 py-2">
                <p className="inline-flex items-center gap-2 text-sm font-semibold"><span className="dot-live" aria-hidden />{t("ui.liveStock")}</p>
                <p className="text-xs text-white/50">Rustington, UK</p>
              </div>
              <ul className="space-y-2">
                {live.map((p) => {
                  const s = summarise(p);
                  const n = onHand(p);
                  return (
                    <li key={p.id}>
                      <Link href={`/products/${p.slug}`} className="group flex items-center gap-4 rounded-2xl bg-white p-2.5 text-navy transition hover:shadow-soft">
                        <div className="size-20 shrink-0 overflow-hidden rounded-xl"><ProductArt brandSlug={p.brand?.slug} categorySlug={p.category?.slug} /></div>
                        <div className="min-w-0 flex-1">
                          <p className="eyebrow text-navy/45">{p.brand?.name}</p>
                          <p className="truncate font-bold">{p.name}</p>
                          <div className="mt-1 flex items-center gap-2 text-sm">
                            {s.from !== null && <span className="tnum font-semibold">{s.varied ? t("common.from", { price: money(s.from) }) : money(s.from)}</span>}
                            <StockPill status={s.status}>{n > 0 ? t("ui.inStockShort", { n }) : undefined}</StockPill>
                          </div>
                        </div>
                        <ArrowUpRight className="mr-2 size-5 text-navy/30 transition group-hover:text-ocean" aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <p className="px-3 pb-1 pt-3 text-xs text-white/55">{t("ui.liveStockText")}</p>
            </div>
          </HeroItem>
        </div>
        <Waves />
      </section>

      {/* PERKS */}
      <section className="relative z-10 mx-auto -mt-6 max-w-7xl px-5">
        <Reveal className="grid gap-3 rounded-[22px] border border-line bg-white p-3 shadow-soft sm:grid-cols-3">
          {[[Truck, t("ui.perkShipping")], [BadgePoundSterling, t("ui.perkPrice")], [MessagesSquare, t("ui.perkRiders")]].map(([Icon, label], i) => {
            const I = Icon as typeof Truck;
            return <div key={i} className="flex items-center gap-3 rounded-2xl px-4 py-3"><span className="grid size-10 place-items-center rounded-xl bg-foam text-ocean"><I className="size-5" aria-hidden /></span><span className="font-semibold">{label as string}</span></div>;
          })}
        </Reveal>
      </section>

      {/* BRANDS BENTO */}
      <section className="mx-auto max-w-7xl px-5 pt-24">
        <div className="flex items-end justify-between gap-4">
          <div><p className="eyebrow text-ocean">{t("home.ourBrands")}</p><h2 className="display mt-2 text-4xl md:text-5xl">{t("ui.shopAll")}</h2></div>
        </div>
        <StaggerGrid className="mt-8 grid auto-rows-[190px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((b, i) => (
            <StaggerItem key={b.id} className={spanFor(i)}>
              <Lift className="h-full">
                <Link href={`/brands/${b.slug}`} className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] p-6 transition-shadow hover:shadow-[0_24px_50px_-24px_rgba(3,32,62,.55)] ${i === 0 ? "bg-deep text-white" : i === 1 ? "bg-ocean text-white" : "border border-line bg-white"}`}>
                  {i < 2 && <div className="grid-lines absolute inset-0 opacity-60 [mask-image:linear-gradient(to_top_left,#000,transparent_70%)]" aria-hidden />}
                  <span aria-hidden className={`display pointer-events-none absolute -bottom-3 -right-2 whitespace-nowrap leading-none outline-text transition-transform duration-700 group-hover:-translate-x-3 motion-reduce:transition-none ${i === 0 ? "text-[7.5rem] text-white/15" : i === 1 ? "text-7xl text-white/20" : "text-6xl text-ocean/10"}`}>{b.name}</span>
                  <div className="relative flex items-start justify-between gap-3">
                    <p className={`text-xs font-semibold ${i < 2 ? "text-sun" : "text-ocean"}`}>{t("home.productCount", { n: b.productCount }).replace(" →", "")}</p>
                    <span className={`grid size-10 place-items-center rounded-full transition group-hover:rotate-45 motion-reduce:transition-none ${i < 2 ? "bg-white/10" : "bg-foam"}`}><ArrowUpRight className="size-5" aria-hidden /></span>
                  </div>
                  <div className="relative">
                    <h3 className={`display ${i === 0 ? "text-5xl md:text-6xl" : "text-3xl"}`}>{b.name}</h3>
                    <p className={`mt-2 max-w-sm text-sm ${i < 2 ? "text-white/70" : "text-navy/65"}`}>{brandTagline(t.locale, b.slug, b.tagline)}</p>
                  </div>
                </Link>
              </Lift>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* MARQUEE */}
      <section className="mt-24 overflow-hidden border-y border-line bg-foam py-6" aria-hidden>
        <div className="marquee-track flex w-max gap-12">
          {[...brands, ...brands, ...brands, ...brands].map((b, i) => <span key={i} className="display whitespace-nowrap text-3xl text-navy/20">{b.name} <span className="text-sun">✦</span></span>)}
        </div>
      </section>

      {/* FAVOURITES */}
      <section className="mx-auto max-w-7xl px-5 pt-24">
        <div className="flex items-end justify-between gap-4">
          <div><p className="eyebrow text-ocean">{t("home.inShop")}</p><h2 className="display mt-2 text-4xl md:text-5xl">{t("home.favourites")}</h2></div>
          <Link href="/search" className="btn btn-ghost btn-sm hidden sm:inline-flex">{t("home.browseAll")}</Link>
        </div>
        <StaggerGrid className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => <StaggerItem key={p.id}><ProductCard p={p} /></StaggerItem>)}
        </StaggerGrid>
      </section>

      {/* TRADE + REPAIR */}
      <section className="mx-auto mt-24 grid max-w-7xl gap-5 px-5 lg:grid-cols-12">
        <Reveal className="relative overflow-hidden rounded-[26px] bg-deep p-8 text-white md:p-12 lg:col-span-8">
          <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(80%_80%_at_100%_0%,#000,transparent)]" aria-hidden />
          <div className="relative grid gap-10 md:grid-cols-2">
            <div>
              <p className="eyebrow text-sun">{t("home.tradeEyebrow")}</p>
              <h2 className="display mt-3 text-4xl">{t("home.tradeTitle")}</h2>
              <p className="mt-4 text-white/70">{t("home.tradeText")}</p>
              <div className="mt-8 flex flex-wrap gap-3"><Link href="/trade/apply" className="btn btn-sun">{t("home.applyTrade")}</Link><Link href="/trade/api" className="btn btn-glass">{t("home.apiDocs")}</Link></div>
            </div>
            <div className="self-end rounded-2xl border border-white/10 bg-black/30 p-5 font-mono text-[12.5px] leading-relaxed text-white/80 shadow-2xl">
              <p className="mb-3 flex gap-1.5" aria-hidden><span className="size-2.5 rounded-full bg-coral/80" /><span className="size-2.5 rounded-full bg-sun/80" /><span className="size-2.5 rounded-full bg-kelp/80" /></p>
              <p className="text-white/40"># {t("ui.apiTitle")}</p>
              <p><span className="text-sun">GET</span> /api/v1/stock?brand=ezzy</p>
              <p className="mt-3 text-white/40">{"{"}</p>
              <p className="pl-4">&quot;sku&quot;: <span className="text-[#7dd3fc]">&quot;EZ-WAVE-4.7-GREEN&quot;</span>,</p>
              <p className="pl-4">&quot;status&quot;: <span className="text-[#86efac]">&quot;in_stock&quot;</span>,</p>
              <p className="pl-4">&quot;on_hand&quot;: <span className="text-sun">3</span></p>
              <p className="text-white/40">{"}"}</p>
            </div>
          </div>
        </Reveal>
        <Reveal className="flex flex-col justify-between rounded-[26px] border border-line bg-white p-8 md:p-10 lg:col-span-4" delay={0.08}>
          <div>
            <span className="grid size-12 place-items-center rounded-2xl bg-foam text-ocean"><Wrench className="size-6" aria-hidden /></span>
            <p className="eyebrow mt-6 text-ocean">{t("home.repairEyebrow")}</p>
            <h2 className="display mt-2 text-3xl">SD Sails</h2>
            <p className="mt-3 text-sm leading-relaxed text-navy/70">{t("home.repairText")}</p>
          </div>
        </Reveal>
      </section>
    </>
  );
}
