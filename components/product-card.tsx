import Link from "next/link";
import type { ProductWithVariants } from "@/lib/catalog";
import { summarise } from "@/lib/catalog";
import { money } from "@/lib/format";
import { StockPill } from "./ui";
import { getT } from "@/lib/i18n/server";
import { Lift } from "./motion";

export async function ProductCard({ p, brandName }: { p: ProductWithVariants; brandName?: string }) {
  const s = summarise(p);
  const t = await getT();
  return (
    <Lift className="h-full">
    <Link href={`/products/${p.slug}`} className="card group flex h-full flex-col overflow-hidden transition-[border-color,box-shadow] hover:border-ocean hover:shadow-[0_8px_30px_-12px_rgba(0,79,159,.35)]">
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-gradient-to-br from-foam to-mist">
        {p.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image_url} alt="" className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
        ) : (
          <span className="display px-6 text-center text-2xl text-ocean/25">{brandName ?? p.brand?.name}</span>
        )}
        {p.clearance && <span className="pill absolute left-3 top-3 bg-coral text-white">{t("common.clearance")}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="eyebrow text-navy/50">{brandName ?? p.brand?.name}</p>
        <h3 className="font-semibold leading-snug group-hover:text-ocean">{p.name}</h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="tnum font-semibold">{s.from === null ? t("common.callForPrice") : s.varied ? t("common.from", { price: money(s.from) }) : money(s.from)}</span>
          <StockPill status={s.status} />
        </div>
      </div>
    </Link>
    </Lift>
  );
}
