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

export async function ProductCard({ p, brandName }: { p: ProductWithVariants; brandName?: string }) {
  const s = summarise(p);
  const t = await getT();
  const brand = brandName ?? p.brand?.name;
  return (
    <Lift className="h-full">
      <Link href={`/products/${p.slug}`} className="card group flex h-full flex-col overflow-hidden transition-[border-color,box-shadow] duration-300 hover:border-ocean/40 hover:shadow-[0_18px_40px_-18px_rgba(0,79,159,.45)]">
        <div className="relative aspect-[4/3]">
          {p.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
          ) : (
            <ProductArt brandSlug={p.brand?.slug} brandName={brand} categorySlug={p.category?.slug} />
          )}
          {p.clearance && <span className="pill absolute left-3 top-3 bg-coral text-white">{t("common.clearance")}</span>}
          <span className="absolute right-3 top-3 grid size-9 translate-y-1 place-items-center rounded-full bg-white text-navy opacity-0 shadow-soft transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" aria-hidden>
            <ArrowUpRight className="size-4" />
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-5">
          <p className="eyebrow text-navy/45">{brand}{p.category ? <span className="text-navy/30"> · {categoryName(t.locale, p.category.slug, p.category.name)}</span> : null}</p>
          <h3 className="text-[1.05rem] font-bold leading-snug transition-colors group-hover:text-ocean">{p.name}</h3>
          <div className="mt-auto flex items-center justify-between gap-2 pt-3">
            <span className="tnum text-lg font-bold">{s.from === null ? <span className="text-base font-semibold text-navy/60">{t("common.callForPrice")}</span> : s.varied ? t("common.from", { price: money(s.from) }) : money(s.from)}</span>
            <StockPill status={s.status} />
          </div>
        </div>
      </Link>
    </Lift>
  );
}
