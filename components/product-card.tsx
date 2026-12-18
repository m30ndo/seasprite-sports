import Link from "next/link";
import type { ProductWithVariants } from "@/lib/catalog";
import { summarise } from "@/lib/catalog";
import { money } from "@/lib/format";
import { StockPill } from "./ui";
import { getT } from "@/lib/i18n/server";
import { categoryName } from "@/lib/i18n/content";
import { Lift } from "./motion";
import { ProductArt } from "./art";
import { ArrowUpRight } from "lucide-react";

/**
 * Product tile: the picture sits on its own soft tile (no boxy card border), with the
 * name and price underneath, magazine style. Hover zooms the picture and slides in an arrow.
 */
export async function ProductCard({ p, brandName, big = false }: { p: ProductWithVariants; brandName?: string; big?: boolean }) {
  const s = summarise(p);
  const t = await getT();
  const brand = brandName ?? p.brand?.name;
  const img = p.image_url?.startsWith("http") ? p.image_url : null;
  return (
    <Lift className="h-full">
      <Link href={`/products/${p.slug}`} className={`pcard group flex h-full flex-col ${big ? "pcard-big" : ""}`}>
        <div className={`pcard-media relative overflow-hidden ${big ? "aspect-[4/3] sm:aspect-auto sm:min-h-[22rem] sm:flex-1" : "aspect-[4/3]"} ${img ? "pcard-photo" : ""}`}>
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt="" loading="lazy" className={`pcard-img h-full w-full object-contain ${big ? "p-10" : "p-4 sm:p-6"}`} />
          ) : p.brand?.hero_url?.startsWith("http") ? (
            <div className="absolute inset-0 overflow-hidden bg-[#03203e]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.brand.hero_url} alt="" loading="lazy" className="pcard-img h-full w-full object-cover opacity-40" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#03203e] via-[#03203e]/60 to-transparent" />
            </div>
          ) : (
            <ProductArt brandSlug={p.brand?.slug} brandName={brand} categorySlug={p.category?.slug} size={big ? "hero" : "card"} />
          )}
          {p.clearance && <span className="pill absolute left-3 top-3 z-10 bg-[#b8322a] text-white shadow-soft">{t("common.clearance")}</span>}
          <span className="pcard-go" aria-hidden><ArrowUpRight className="size-5" /></span>
        </div>
        <div className={`flex flex-col gap-1 ${big ? "px-2 pt-6" : "flex-1 px-1 pt-4"}`}>
          <p className="eyebrow text-accent">{brand}{p.category ? <span className="text-ink/55"> · {categoryName(t.locale, p.category.slug, p.category.name)}</span> : null}</p>
          <h3 className={`${big ? "display-i text-4xl md:text-6xl" : "text-[.95rem] font-bold leading-snug sm:text-[1.08rem]"} pcard-name text-ink`}>{p.name}</h3>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
            <span className={`tnum font-bold ${s.was ? "text-[#d23b30] [[data-theme=dark]_&]:text-[#ff7a6e]" : "text-ink"} ${big ? "text-2xl" : "text-base sm:text-lg"}`}>
              {s.from === null ? <span className="text-base font-semibold text-navy/72">{t("common.callForPrice")}</span> : s.varied ? t("common.from", { price: money(s.from) }) : money(s.from)}
              {s.was ? <s className="ml-2 text-[.8em] font-semibold text-ink/55 decoration-ink/45">{money(s.was)}</s> : null}
            </span>
            <StockPill status={s.status} />
          </div>
        </div>
      </Link>
    </Lift>
  );
}
