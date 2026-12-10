import { searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { PageTitle, Empty } from "@/components/ui";

export const revalidate = 60;
export const metadata = { title: "Clearance" };

export default async function Clearance() {
  const results = await searchProducts("", { clearance: true });
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle eyebrow="While stocks last" title="Clearance" />
      {results.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{results.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        : <Empty>No clearance lines right now.</Empty>}
    </div>
  );
}
