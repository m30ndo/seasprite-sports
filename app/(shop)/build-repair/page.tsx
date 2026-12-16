import { getBuildRepair } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { CardIn } from "@/components/motion";
import { Empty } from "@/components/ui";
import { Hammer } from "lucide-react";

export const revalidate = 60;
export const metadata = { title: "Build & repair | Seasprite Sports" };

export default async function BuildRepair() {
  const results = await getBuildRepair();
  return (
    <>
      <section data-theme="dark" className="bg-[#03203e] text-white">
        <div className="mx-auto max-w-7xl px-5 py-14 md:py-20">
          <p className="eyebrow inline-flex items-center gap-2 text-surf"><Hammer className="size-4" aria-hidden />Build & repair</p>
          <h1 className="display mt-3 max-w-3xl text-5xl [text-wrap:balance] md:text-6xl">Fix it, build it, ride it again</h1>
          <p className="mt-5 max-w-2xl text-white/80">Ding repair kits, sail tape, fin and mast boxes, footstrap inserts, vents and foil plates from Chinook, the parts board builders and repairers trust.</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5 py-12">
        {results.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{results.map((p, i) => <CardIn key={p.id} index={i}><ProductCard p={p} /></CardIn>)}</div>
          : <Empty>Nothing in stock in this range right now.</Empty>}
      </div>
    </>
  );
}
