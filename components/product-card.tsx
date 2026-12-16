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

export async function ProductCard({ p, brandName, big = false }: { p: ProductWithVariants; brandName?: string; big?: boolean }) {
  const s = summarise(p);
  const t = await getT();
  const brand = brandName ?? p.brand?.name;
  const img = p.image_url?.startsWith("http") ? p.image_url : null;
  return (
    <Lift className="h-full">
      <Link href={`/products/${p.slug}`} className="card group flex h-full flex-col overflow-hidden transition-[border-color,box-shadow] duration-300 hover:border-surf/60 hover:shadow-[0_24px_50px_-24px_rgba(5,177,197,.5)]">
        <div className={`relative ${big ? "aspect-[4/3] sm:aspect-auto sm:flex-1" : "aspect-[4/3]"} ${img ? "bg-white" : ""}`}>
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt="" loading="lazy" className="h-full w-full object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
          ) : p.brand?.hero_url?.startsWith("http") ? (
            <div className="absolute inset-0 overflow-hidden bg-[#03203e]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.brand.hero_url} alt="" loading="lazy" className="h-full w-full object-cover opacity-40 transition-transform duration-500 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#03203e] via-[#03203e]/60 to-transparent" />
            </div>
          ) : (
            <ProductArt brandSlug={p.brand?.slug} brandName={brand} categorySlug={p.category?.slug} size={big ? "hero" : "card"} />
          )}
          {p.clearance && <span className="pill absolute left-3 top-3 bg-[#b8322a] text-white">{t("common.clearance")}</span>}
          <span className="absolute right-3 top-3 grid size-9 translate-y-1 place-items-center rounded-full bg-accent text-on-accent opacity-0 shadow-soft transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" aria-hidden>
            <ArrowUpRight className="size-4" />
          </span>
        </div>
        <div className={`flex flex-col gap-1.5 ${big ? "p-7" : "flex-1 p-5"}`}>
          <p className="eyebrow text-accent/80">{brand}{p.category ? <span className="text-ink/65"> · {categoryName(t.locale, p.category.slug, p.category.name)}</span> : null}</p>
          <h3 className={`${big ? "display-i text-4xl md:text-5xl" : "text-[1.05rem] font-bold leading-snug"} text-ink transition-colors group-hover:text-accent`}>{p.name}</h3>
          <div className="mt-auto flex items-center justify-between gap-2 pt-3">
            <span className={`tnum font-bold text-ink ${big ? "text-2xl" : "text-lg"}`}>{s.from === null ? <span className="text-base font-semibold text-navy/72">{t("common.callForPrice")}</span> : s.varied ? t("common.from", { price: money(s.from) }) : money(s.from)}</span>
            <StockPill status={s.status} />
          </div>
        </div>
      </Link>
    </Lift>
  );
}
