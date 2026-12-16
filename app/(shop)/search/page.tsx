import { searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { CardIn } from "@/components/motion";
import { PageTitle, Empty } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { getPageHeader, isCustom } from "@/lib/page-headers";
import { PageBanner } from "@/components/page-banner";

export async function generateMetadata() { const t = await getT(); return { title: t("search.title") }; }

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const [results, t, header] = await Promise.all([searchProducts(q.trim()), getT(), getPageHeader("search")]);
  const banner = isCustom(header);
  const box = <form action="/search"><input name="q" defaultValue={q} placeholder={t("search.placeholder")} className="input w-64 text-navy" aria-label={t("search.title")} /></form>;
  // A search term always shows as the heading; the editor's heading is for the "all products" view.
  const h = q ? { ...header, heading: "" } : header;
  return (
    <>
    {banner && <PageBanner h={h} eyebrow={t("search.title")} heading={q ? `“${q}”` : t("search.allProducts")}><div className="mt-8">{box}</div></PageBanner>}
    <div className="mx-auto max-w-7xl px-5 py-12">
      {!banner && <PageTitle eyebrow={t("search.title")} title={q ? `“${q}”` : t("search.allProducts")}>{box}</PageTitle>}
      {results.length ? <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">{results.map((p, i) => <CardIn key={p.id} index={i}><ProductCard p={p} /></CardIn>)}</div>
        : <Empty>{t("search.empty")}</Empty>}
    </div>
    </>
  );
}
