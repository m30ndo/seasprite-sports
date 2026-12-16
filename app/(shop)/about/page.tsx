import Link from "next/link";
import { ArrowRight, Globe2, Truck } from "lucide-react";
import { getBrandsWithCounts } from "@/lib/catalog";
import { supabaseAdmin } from "@/lib/supabase";
import { ProductArt } from "@/components/art";

export const metadata = { title: "About us | Seasprite Sports" };

// Content supplied by Jez (15 Dec). Keyed by brand slug; brands not in the shop are skipped.
const STORY: { slug: string; kicker: string; name: string; line: string; body?: string }[] = [
  { slug: "mk-booms", kicker: "100% carbon booms", name: "MK Booms", line: "A high functioning boom made for high functioning sailors", body: "…meet the next generation carbon boom." },
  { slug: "lefeet", kicker: "Hardcore performance | underwater scooter", name: "Lefeet", line: "Explore Lefeet's underwater sea scooters for seamless scuba diving.", body: "Enjoy high-performance snorkelling with compact, powerful motors." },
  { slug: "rrd", kicker: "Windsurfing, kiteboarding, wingfoiling and more", name: "RRD", line: "Roberto Ricci has a rich history in surf sports beginning in the late 80s and is now a major worldwide brand, always innovating and pushing the limits across a wide range of products." },
  { slug: "ezzy", kicker: "Windsurfing sails, masts and accessories", name: "Ezzy Sails", line: "The ultimate quality and performance in windsurf sails, masts and more." },
  { slug: "windsurfing-hawaii", kicker: "Since 1974", name: "Windsurfing Hawaii", line: "Not for hype. For the stoke. And with respect for the roots, the environment, and each other." },
  { slug: "chinook", kicker: "Windsurfing parts and accessories", name: "Chinook Windsurfing", line: "Championed by the world's best sailors, Chinook have positioned themselves as the brand you go for when you don't want to compromise." },
  { slug: "atan", kicker: "Wetsuit boots for that barefoot feeling", name: "Atan Wetsuit Boots", line: "Super warm, super flexible and surprisingly tough, Atan boots are the ultimate combination of warmth with a barefoot feeling." },
];

export default async function AboutPage() {
  const brands = await getBrandsWithCounts();
  const bySlug = new Map(brands.map((b) => [b.slug, b]));
  // One product photo per brand (first by sort) for brands without a lifestyle hero; Lefeet keeps its hero.
  const { data: shots } = await supabaseAdmin().from("products").select("brand_id, image_url, sort")
    .like("image_url", "http%").eq("status", "active").eq("show_retail", true).order("sort");
  const photo = new Map<string, string>();
  for (const r of shots ?? []) if (!photo.has(r.brand_id)) photo.set(r.brand_id, r.image_url!);
  const stories = STORY.map((s) => ({ ...s, brand: bySlug.get(s.slug) })).filter((s) => s.brand)
    .map((s) => ({ ...s, hero: s.slug === "lefeet" ? s.brand!.hero_url : null, photo: photo.get(s.brand!.id) ?? null }));

  return (
    <main>
      <section data-theme="dark" className="relative overflow-hidden bg-[#03203e] text-white">
        <div className="mx-auto max-w-7xl px-5 py-20 md:py-28">
          <p className="eyebrow text-surf">About us</p>
          <h1 className="display mt-3 max-w-4xl text-5xl [text-wrap:balance] md:text-7xl">UK distributor and brand ambassador</h1>
          <p className="mt-6 max-w-2xl text-lg text-white/80">
            Seasprite are the official UK distributor for RRD, Ezzy, MK, AV Boards, Chinook, Atan and Lefeet Water Scooters.
          </p>
          <div className="mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
            <div className="flex gap-4 rounded-2xl bg-white/[.07] p-5 ring-1 ring-white/10">
              <Truck className="size-6 shrink-0 text-surf" aria-hidden />
              <p className="text-sm text-white/85"><strong className="block text-base text-white">Free UK shipping</strong>All orders over £50 ship free within the UK.</p>
            </div>
            <div className="flex gap-4 rounded-2xl bg-white/[.07] p-5 ring-1 ring-white/10">
              <Globe2 className="size-6 shrink-0 text-surf" aria-hidden />
              <p className="text-sm text-white/85"><strong className="block text-base text-white">We ship across Europe</strong>
                <a href="https://seaspritesports.com/pages/eu-shipping-brexit-its-very-simple" target="_blank" rel="noopener" className="font-semibold text-surf underline underline-offset-4">European shipping details</a></p>
            </div>
          </div>
          <ul className="mt-10 flex flex-wrap gap-2">
            {brands.map((b) => (
              <li key={b.id}><Link href={`/brands/${b.slug}`} className="inline-block rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-white/20 transition hover:bg-surf hover:text-[#03203e] hover:ring-surf">{b.name}</Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 md:py-24">
        <p className="eyebrow text-accent">Our brands</p>
        <h2 className="display mt-2 text-4xl md:text-5xl">The kit we stand behind</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {stories.map(({ slug, kicker, name, line, body, brand, hero, photo }, i) => (
            <Link key={slug} href={`/brands/${slug}`}
              className={`group relative flex min-h-72 flex-col justify-end overflow-hidden rounded-[24px] bg-[#03203e] p-7 text-white ring-1 ring-ink/10 transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(5,177,197,.55)] ${i === 0 ? "md:col-span-2" : ""}`}>
              {hero?.startsWith("http") ? (<>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40 transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#03203e] via-[#03203e]/70 to-transparent" />
              </>) : (
                <div className={`relative mb-6 overflow-hidden rounded-2xl bg-white ${i === 0 ? "aspect-[16/10] md:aspect-[21/7]" : "aspect-[16/10]"}`}>
                  {photo
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={photo} alt="" className="h-full w-full object-contain p-6 transition duration-700 group-hover:scale-105" />
                    : <ProductArt brandSlug={slug} brandName={brand!.name} size="hero" />}
                </div>
              )}
              <div className="relative">
                <p className="eyebrow text-surf">{kicker}</p>
                <h3 className="display mt-2 text-3xl md:text-4xl">{name}</h3>
                <p className="mt-3 max-w-xl text-white/85">{line}{body && <> {body}</>}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-surf">Shop {name} <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
