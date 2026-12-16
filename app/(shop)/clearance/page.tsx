import { searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { CardIn } from "@/components/motion";
import { PageTitle, Empty } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { getPageHeader, isCustom } from "@/lib/page-headers";
import { PageBanner } from "@/components/page-banner";

export const revalidate = 60;
export async function generateMetadata() { const t = await getT(); return { title: t("clearance.title") }; }

export default async function Clearance() {
  const [results, t, header] = await Promise.all([searchProducts("", { clearance: true }), getT(), getPageHeader("clearance")]);
  const banner = isCustom(header);
  return (
    <>
    {banner && <PageBanner h={header} eyebrow={t("clearance.eyebrow")} heading={t("clearance.title")} />}
    <div className="mx-auto max-w-7xl px-5 py-12">
      {!banner && <PageTitle eyebrow={t("clearance.eyebrow")} title={t("clearance.title")} />}
      {results.length ? <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">{results.map((p, i) => <CardIn key={p.id} index={i}><ProductCard p={p} /></CardIn>)}</div>
        : <Empty>{t("clearance.empty")}</Empty>}
    </div>
    </>
  );
}
