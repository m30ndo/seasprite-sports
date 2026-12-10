import Link from "next/link";
import { getBrandsWithCounts, searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";

export const revalidate = 60;

export default async function Home() {
  const brands = (await getBrandsWithCounts()).filter((b) => b.productCount > 0);
  const featured = (await searchProducts("")).filter((p) => ["ezzy-wave", "ezzy-flight-wing-v3", "mk-wave-cpw-mkii", "atan-hot-mistral-boot", "chinook-rdg-carbon-boom-135-185cm-24-5mm", "rrd-religion-y30-pack", "ezzy-zeta", "chinook-1-bolt-tendon-base-euro-pin"].includes(p.slug));
  return (
    <>
      <section className="relative overflow-hidden bg-deep text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,#004f9f_0,transparent_55%),radial-gradient(circle_at_10%_90%,#0e1b4d_0,transparent_50%)]" />
        <svg className="absolute bottom-0 left-0 w-full text-white" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden><path fill="currentColor" d="M0 50 C 240 10 480 90 720 50 S 1200 10 1440 50 V80 H0Z" /></svg>
        <div className="relative mx-auto max-w-7xl px-5 pb-28 pt-20 md:pt-28">
          <p className="eyebrow text-sun">UK distributor and brand ambassador</p>
          <h1 className="display mt-4 max-w-4xl text-5xl md:text-7xl">Kit that's built for the stoke.</h1>
          <p className="mt-6 max-w-2xl text-lg text-white/80">Sails, booms, masts, wings, kites and boots from Ezzy, RRD, Chinook, MK, Atan and Windsurfing Hawaii. Live stock on every product, free UK shipping over £50.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/brands/ezzy" className="btn bg-white text-navy hover:bg-sun">Shop Ezzy sails</Link>
            <Link href="/trade" className="btn border border-white/30 hover:border-white">Trade portal</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <p className="eyebrow text-ocean">Our brands</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((b) => (
            <Link key={b.id} href={`/brands/${b.slug}`} className="card group p-6 transition hover:border-ocean">
              <h2 className="display text-2xl group-hover:text-ocean">{b.name}</h2>
              <p className="mt-2 text-sm text-navy/70">{b.tagline}</p>
              <p className="mt-4 text-xs font-semibold text-ocean">{b.productCount} products →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5">
        <div className="flex items-end justify-between">
          <div><p className="eyebrow text-ocean">In the shop now</p><h2 className="display mt-1 text-3xl">Rider favourites</h2></div>
          <Link href="/search" className="text-sm font-semibold text-ocean">Browse everything →</Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      <section className="mx-auto mt-20 grid max-w-7xl gap-6 px-5 md:grid-cols-2">
        <div className="card bg-foam p-8">
          <p className="eyebrow text-ocean">For shops and schools</p>
          <h2 className="display mt-2 text-3xl">Trade accounts with live stock</h2>
          <p className="mt-3 text-navy/75">See your trade price and live UK stock on every line, order on account, and plug our stock feed straight into your own website with an API key.</p>
          <div className="mt-6 flex gap-3"><Link href="/trade/apply" className="btn btn-primary">Apply for trade</Link><Link href="/trade/api" className="btn btn-ghost">API docs</Link></div>
        </div>
        <div className="card p-8">
          <p className="eyebrow text-ocean">Authorised sail repair service</p>
          <h2 className="display mt-2 text-3xl">SD Sails</h2>
          <p className="mt-3 text-navy/75">SD Sails are our recommended repairer for Ezzy and RRD sails, with matching materials and over 35 years in the industry. WhatsApp Simon on 07760 777844 with pictures for a free quote. All brands welcome.</p>
        </div>
      </section>
    </>
  );
}
