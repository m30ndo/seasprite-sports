import { getBuildRepair } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { CardIn } from "@/components/motion";
import { Empty } from "@/components/ui";
import { Hammer } from "lucide-react";
import { getPageHeader } from "@/lib/page-headers";
import { PageBanner } from "@/components/page-banner";

export const revalidate = 60;
export const metadata = { title: "Build & repair | Seasprite Sports" };

export default async function BuildRepair() {
  const [results, header] = await Promise.all([getBuildRepair(), getPageHeader("build-repair")]);
  return (
    <>
      <PageBanner h={header} icon={<Hammer className="size-4" aria-hidden />} eyebrow="Build & repair" heading="Fix it, build it, ride it again"
        subtext="Ding repair kits, sail tape, fin and mast boxes, footstrap inserts, vents and foil plates from Chinook, the parts board builders and repairers trust." />
      <div className="mx-auto max-w-7xl px-5 py-12">
        {results.length ? <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">{results.map((p, i) => <CardIn key={p.id} index={i}><ProductCard p={p} /></CardIn>)}</div>
          : <Empty>Nothing in stock in this range right now.</Empty>}
      </div>
    </>
  );
}
