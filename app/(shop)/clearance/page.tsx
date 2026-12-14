import { searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { CardIn } from "@/components/motion";
import { PageTitle, Empty } from "@/components/ui";
import { getT } from "@/lib/i18n/server";

export const revalidate = 60;
export async function generateMetadata() { const t = await getT(); return { title: t("clearance.title") }; }

export default async function Clearance() {
  const results = await searchProducts("", { clearance: true });
  const t = await getT();
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle eyebrow={t("clearance.eyebrow")} title={t("clearance.title")} />
      {results.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{results.map((p, i) => <CardIn key={p.id} index={i}><ProductCard p={p} /></CardIn>)}</div>
        : <Empty>{t("clearance.empty")}</Empty>}
    </div>
  );
}
