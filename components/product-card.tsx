import Link from "next/link";
import type { ProductWithVariants } from "@/lib/catalog";
import { summarise } from "@/lib/catalog";
import { money } from "@/lib/format";
import { StockPill } from "./ui";

export function ProductCard({ p, brandName }: { p: ProductWithVariants; brandName?: string }) {
  const s = summarise(p);
  return (
    <Link href={`/products/${p.slug}`} className="card group flex flex-col overflow-hidden transition hover:border-ocean hover:shadow-[0_8px_30px_-12px_rgba(0,79,159,.35)]">
      <div className="relative grid aspect-[4/3] place-items-center bg-gradient-to-br from-foam to-mist">
        {p.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="display px-6 text-center text-2xl text-ocean/25">{brandName ?? p.brand?.name}</span>
        )}
        {p.clearance && <span className="pill absolute left-3 top-3 bg-coral text-white">Clearance</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="eyebrow text-navy/50">{brandName ?? p.brand?.name}</p>
        <h3 className="font-semibold leading-snug group-hover:text-ocean">{p.name}</h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="tnum font-semibold">{s.from === null ? "Call for price" : `${s.varied ? "From " : ""}${money(s.from)}`}</span>
          <StockPill status={s.status} />
        </div>
      </div>
    </Link>
  );
}
