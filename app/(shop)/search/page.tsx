import { searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { CardIn } from "@/components/motion";
import { PageTitle, Empty } from "@/components/ui";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() { const t = await getT(); return { title: t("search.title") }; }

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const results = await searchProducts(q.trim());
  const t = await getT();
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle eyebrow={t("search.title")} title={q ? `“${q}”` : t("search.allProducts")}>
        <form action="/search"><input name="q" defaultValue={q} placeholder={t("search.placeholder")} className="input w-64" aria-label={t("search.title")} /></form>
      </PageTitle>
      {results.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{results.map((p, i) => <CardIn key={p.id} index={i}><ProductCard p={p} /></CardIn>)}</div>
        : <Empty>{t("search.empty")}</Empty>}
    </div>
  );
}
