import { searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { PageTitle, Empty } from "@/components/ui";

export const metadata = { title: "Search" };

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const results = await searchProducts(q.trim());
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle eyebrow="Search" title={q ? `“${q}”` : "All products"}>
        <form action="/search"><input name="q" defaultValue={q} placeholder="Search…" className="input w-64" aria-label="Search" /></form>
      </PageTitle>
      {results.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{results.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        : <Empty>Nothing matched. Try a brand or product name, like “Zeta” or “boom”.</Empty>}
    </div>
  );
}
