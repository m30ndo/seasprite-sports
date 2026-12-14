import Link from "next/link";
import { getBrandsWithCounts, searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { getT } from "@/lib/i18n/server";
import { brandTagline } from "@/lib/i18n/content";
import { HeroGlow, HeroItem, HeroStagger, Reveal, StaggerGrid, StaggerItem, Lift } from "@/components/motion";

export const revalidate = 60;

export default async function Home() {
  const brands = (await getBrandsWithCounts()).filter((b) => b.productCount > 0);
  const featured = (await searchProducts("")).filter((p) => ["ezzy-wave", "ezzy-flight-wing-v3", "mk-wave-cpw-mkii", "atan-hot-mistral-boot", "chinook-rdg-carbon-boom-135-185cm-24-5mm", "rrd-religion-y30-pack", "ezzy-zeta", "chinook-1-bolt-tendon-base-euro-pin"].includes(p.slug));
  const t = await getT();
  return (
    <>
      <section className="relative overflow-hidden bg-deep text-white">
        <HeroGlow className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,#004f9f_0,transparent_55%),radial-gradient(circle_at_10%_90%,#0e1b4d_0,transparent_50%)]" />
        <svg className="absolute bottom-0 left-0 w-full text-white" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden><path fill="currentColor" d="M0 50 C 240 10 480 90 720 50 S 1200 10 1440 50 V80 H0Z" /></svg>
        <HeroStagger className="relative mx-auto max-w-7xl px-5 pb-28 pt-20 md:pt-28">
          <HeroItem><p className="eyebrow text-sun">{t("home.eyebrow")}</p></HeroItem>
          <HeroItem><h1 className="display mt-4 max-w-4xl text-5xl md:text-7xl">{t("home.title")}</h1></HeroItem>
          <HeroItem><p className="mt-6 max-w-2xl text-lg text-white/80">{t("home.intro")}</p></HeroItem>
          <HeroItem className="mt-8 flex flex-wrap gap-3">
            <Link href="/brands/ezzy" className="btn bg-white text-navy hover:bg-sun">{t("home.shopEzzy")}</Link>
            <Link href="/trade" className="btn border border-white/30 hover:border-white">{t("home.tradePortal")}</Link>
          </HeroItem>
        </HeroStagger>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <p className="eyebrow text-ocean">{t("home.ourBrands")}</p>
        <StaggerGrid className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((b) => (
            <StaggerItem key={b.id}><Lift className="h-full"><Link href={`/brands/${b.slug}`} className="card group block h-full p-6 transition-colors hover:border-ocean">
              <h2 className="display text-2xl group-hover:text-ocean">{b.name}</h2>
              <p className="mt-2 text-sm text-navy/70">{brandTagline(t.locale, b.slug, b.tagline)}</p>
              <p className="mt-4 text-xs font-semibold text-ocean">{t("home.productCount", { n: b.productCount })}</p>
            </Link></Lift></StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      <section className="mx-auto max-w-7xl px-5">
        <div className="flex items-end justify-between">
          <div><p className="eyebrow text-ocean">{t("home.inShop")}</p><h2 className="display mt-1 text-3xl">{t("home.favourites")}</h2></div>
          <Link href="/search" className="text-sm font-semibold text-ocean">{t("home.browseAll")}</Link>
        </div>
        <StaggerGrid className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => <StaggerItem key={p.id}><ProductCard p={p} /></StaggerItem>)}
        </StaggerGrid>
      </section>

      <section className="mx-auto mt-20 grid max-w-7xl gap-6 px-5 md:grid-cols-2">
        <Reveal className="card bg-foam p-8">
          <p className="eyebrow text-ocean">{t("home.tradeEyebrow")}</p>
          <h2 className="display mt-2 text-3xl">{t("home.tradeTitle")}</h2>
          <p className="mt-3 text-navy/75">{t("home.tradeText")}</p>
          <div className="mt-6 flex gap-3"><Link href="/trade/apply" className="btn btn-primary">{t("home.applyTrade")}</Link><Link href="/trade/api" className="btn btn-ghost">{t("home.apiDocs")}</Link></div>
        </Reveal>
        <Reveal className="card p-8" delay={0.08}>
          <p className="eyebrow text-ocean">{t("home.repairEyebrow")}</p>
          <h2 className="display mt-2 text-3xl">SD Sails</h2>
          <p className="mt-3 text-navy/75">{t("home.repairText")}</p>
        </Reveal>
      </section>
    </>
  );
}
