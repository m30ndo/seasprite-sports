import Link from "next/link";
import type { ProductWithVariants } from "@/lib/catalog";
import { money } from "@/lib/format";
import { getT } from "@/lib/i18n/server";
import { Reveal } from "@/components/motion";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";

// Lefeet brand page story, rebuilt from the old Shopify collection page (photos live in public/brands/lefeet).
const IMG = "/brands/lefeet/page";
const price = (products: ProductWithVariants[], slug: string) => {
  const p = products.find((x) => x.slug === slug);
  const pence = p?.variants.map((v) => v.rrp_pence).filter((n): n is number => n != null).sort((a, b) => a - b)[0];
  return p ? { name: p.name, slug: p.slug, price: money(pence) } : null;
};

/* eslint-disable @next/next/no-img-element */
export async function LefeetTop({ products }: { products: ProductWithVariants[] }) {
  const t = await getT();
  const uses = [
    { img: "freedive.webp", title: t("lefeet.useFreediving"), picks: ["lefeet-p1-standard", "lefeet-p1-xr"] },
    { img: "photodive.webp", title: t("lefeet.usePhoto"), picks: ["lefeet-p1-lite", "lefeet-p1-xr-dual-set"] },
    { img: "recdive.webp", title: t("lefeet.useRec"), picks: ["lefeet-p1-xr", "lefeet-p1-xr-dual-set"] },
  ];
  const feats = [
    { img: "battery3-pc-h.webp", title: t("lefeet.featAirTitle"), body: t("lefeet.featAirBody") },
    { img: "5-pc-h.webp", title: t("lefeet.featWaterTitle"), body: t("lefeet.featWaterBody") },
    { img: "scale3.jpg", title: t("lefeet.featSmallTitle"), body: t("lefeet.featSmallBody") },
  ];
  return (
    <>
      <div className="border-b border-ink/10 bg-[#ff4f1a]/[.08]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-5">
          <img src={`${IMG}/lefeet-logo.png`} alt="Lefeet" className="h-9 w-auto rounded-md" />
          <p className="flex-1 text-ink/85"><strong className="mr-2 font-[family-name:var(--font-display)] uppercase tracking-wide text-[#ff6a3d]">{t("lefeet.stockTitle")}</strong>{t("lefeet.stockBody")}</p>
          <a href="tel:01903778828" className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2 text-sm font-semibold text-ink transition hover:border-accent hover:text-accent"><Phone className="size-4" aria-hidden />{t("lefeet.stockCta")}</a>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-5 pt-16">
        <Reveal>
          <p className="eyebrow text-sun">{t("lefeet.introEyebrow")}</p>
          <h2 className="display mt-3 max-w-4xl text-4xl text-ink [text-wrap:balance] md:text-6xl">{t("lefeet.introTitle")}</h2>
          <p className="mt-5 max-w-2xl text-lg text-ink/80">{t("lefeet.introBody")}</p>
        </Reveal>
        <p className="eyebrow mt-12 text-ink/60">{t("lefeet.useEyebrow")}</p>
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          {uses.map((u, i) => (
            <Reveal key={u.img} delay={i * 0.08} className="group relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-[28px] border border-ink/10 p-6">
              <img src={`${IMG}/${u.img}`} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-105 motion-reduce:transition-none" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#03203e] via-[#03203e]/55 to-transparent" aria-hidden />
              <h3 className="display text-3xl text-white">{u.title}</h3>
              <ul className="mt-4 grid gap-2">
                {u.picks.map((s) => price(products, s)).filter((x) => !!x).map((x) => (
                  <li key={x!.slug}>
                    <Link href={`/products/${x!.slug}`} className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3 text-white backdrop-blur transition hover:bg-white/20">
                      <span className="font-semibold">{x!.name}</span>
                      <span className="tnum inline-flex items-center gap-2 text-sm text-white/85">{x!.price}<ArrowUpRight className="size-4" aria-hidden /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 pt-16 md:grid-cols-3">
        {feats.map((f, i) => (
          <Reveal key={f.img} delay={i * 0.08} className="overflow-hidden rounded-[28px] border border-ink/10 bg-white">
            <img src={`${IMG}/${f.img}`} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <div className="p-6 text-[#03203e]">
              <h3 className="display text-2xl">{f.title}</h3>
              <p className="mt-2 text-sm text-[#03203e]/75">{f.body}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <Specs products={products} />
    </>
  );
}

async function Specs({ products }: { products: ProductWithVariants[] }) {
  const t = await getT();
  const std = price(products, "lefeet-p1-standard");
  const xr = price(products, "lefeet-p1-xr");
  const tick = "✓";
  const rows: [string, string, string][] = [
    [t("lefeet.specWeight"), "2.4 kg", "3.2 kg"],
    [t("lefeet.specDimensions"), `247 × 315 × 130 mm, ${t("lefeet.specNoBracket")}`, `247 × 401 × 130 mm, ${t("lefeet.specNoBracket")}`],
    [t("lefeet.specRuntime"), t("lefeet.specUpTo", { n: 60 }), t("lefeet.specUpTo", { n: 90 })],
    [t("lefeet.specDepth"), "60 m", "60 m"],
    [t("lefeet.specScreen"), t("lefeet.specOled"), t("lefeet.specOled")],
    [t("lefeet.specSpeed"), "3.2 m/s", "3.6 m/s"],
    [t("lefeet.specWireless"), tick, tick],
    [t("lefeet.specMaterial"), t("lefeet.specAluminium"), t("lefeet.specAluminium")],
    [t("lefeet.specGears"), "4", "5"],
    [t("lefeet.specCharging"), t("lefeet.specCharger"), t("lefeet.specCharger")],
    [t("lefeet.specFlight"), tick, tick],
    [`${t("lefeet.specReverse")} (${t("lefeet.specReverseNote")})`, tick, tick],
    [t("lefeet.specSpare"), tick, tick],
  ];
  const battery: [string, string, string][] = [
    [t("lefeet.specCapacity"), "100Wh", "160Wh"],
    [t("lefeet.specNominal"), "21.6V", "21.6V"],
    [t("lefeet.specChargeV"), "25.2V", "25.2V"],
    [t("lefeet.specRated"), "4600mAh", "7400mAh"],
    [t("lefeet.specCell"), "6INR22/71", "6INR22/71-2"],
  ];
  const head = [
    { p: std, img: "/brands/lefeet/products/p1-standard-1.webp" },
    { p: xr, img: "/brands/lefeet/products/p1-xr-1.webp" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 pt-20">
      <Reveal><h2 className="display-i text-4xl text-ink md:text-5xl">{t("lefeet.specTitle")}</h2></Reveal>
      <div className="mt-8 overflow-x-auto rounded-[28px] border border-ink/10 bg-ink/[.03]">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-ink/10">
              <th className="w-1/3 p-5" />
              {head.map((h) => (
                <th key={h.img} className="p-5 align-bottom">
                  {h.p && (
                    <Link href={`/products/${h.p.slug}`} className="group block text-center">
                      <img src={h.img} alt="" className="mx-auto h-36 w-36 rounded-2xl bg-white object-contain p-2 transition group-hover:scale-105" />
                      <span className="display mt-3 block text-2xl text-ink">{h.p.name}</span>
                      <span className="tnum text-ink/70">{h.p.price}</span>
                    </Link>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([k, a, b]) => (
              <tr key={k} className="border-b border-ink/[.07] last:border-0">
                <th scope="row" className="p-4 pl-5 font-semibold text-ink/75">{k}</th>
                <td className="p-4 text-center text-ink">{a}</td>
                <td className="p-4 text-center text-ink">{b}</td>
              </tr>
            ))}
            <tr className="bg-ink/[.04]"><th colSpan={3} className="p-4 pl-5 font-[family-name:var(--font-display)] text-lg uppercase tracking-wide text-accent">{t("lefeet.specBattery")}</th></tr>
            {battery.map(([k, a, b]) => (
              <tr key={k} className="border-b border-ink/[.07] last:border-0">
                <th scope="row" className="p-4 pl-5 font-semibold text-ink/75">{k}</th>
                <td className="tnum p-4 text-center text-ink">{a}</td>
                <td className="tnum p-4 text-center text-ink">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export async function LefeetBatteries() {
  const t = await getT();
  const items = [
    { img: "battery1-pc-h.webp", title: t("lefeet.battDischargeTitle"), body: t("lefeet.battDischargeBody") },
    { img: "battery-pc-2.webp", title: t("lefeet.battSwapTitle"), body: t("lefeet.battSwapBody") },
    { img: "dual.jpg", title: t("lefeet.battDualTitle"), body: t("lefeet.battDualBody") },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 pb-6 pt-20">
      <Reveal><h2 className="display-i text-4xl text-ink md:text-5xl">{t("lefeet.battTitle")}</h2></Reveal>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {items.map((f, i) => (
          <Reveal key={f.img} delay={i * 0.08} className="overflow-hidden rounded-[28px] border border-ink/10 bg-white">
            <img src={`${IMG}/${f.img}`} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <div className="p-6 text-[#03203e]">
              <h3 className="display text-2xl">{f.title}</h3>
              <p className="mt-2 text-sm text-[#03203e]/75">{f.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <h2 className="display-i mt-20 text-4xl text-ink md:text-5xl">{t("lefeet.shopTitle")}</h2>
    </section>
  );
}

export async function LefeetBottom() {
  const t = await getT();
  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-10">
        <Reveal>
          <h2 className="display-i text-3xl text-ink md:text-4xl">{t("lefeet.boxTitle")}</h2>
          <div className="mt-6 overflow-hidden rounded-[28px] border border-ink/10 bg-white p-4 md:p-8">
            <img src={`${IMG}/im_banner_06_large-pc-h.webp`} alt={t("lefeet.boxTitle")} loading="lazy" className="w-full" />
          </div>
        </Reveal>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16">
        <Reveal className="flex flex-col items-start justify-between gap-6 rounded-[28px] border border-accent/30 bg-accent/[.06] p-8 md:flex-row md:items-center md:p-10">
          <div>
            <h2 className="display text-3xl text-ink md:text-4xl">{t("lefeet.tradeTitle")}</h2>
            <p className="mt-2 text-ink/80">{t("lefeet.tradeBody")}</p>
          </div>
          <Link href="/trade/apply" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-on-accent transition hover:-translate-y-0.5">{t("lefeet.tradeCta")}<ArrowRight className="size-4" aria-hidden /></Link>
        </Reveal>
      </section>
    </>
  );
}
