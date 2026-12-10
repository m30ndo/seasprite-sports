import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrandPage } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { PageTitle, Empty } from "@/components/ui";

export const revalidate = 60;

export default async function BrandPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ c?: string }> }) {
  const { slug } = await params;
  const { c } = await searchParams;
  const data = await getBrandPage(slug);
  if (!data) notFound();
  const { brand, categories, products } = data;
  const used = categories.filter((cat) => products.some((p) => p.category_id === cat.id));
  const active = used.find((cat) => cat.slug === c);
  const list = active ? products.filter((p) => p.category_id === active.id) : products;
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle eyebrow={brand.tagline ?? undefined} title={brand.name} />
      {used.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <Link href={`/brands/${slug}`} className={`btn btn-sm ${!active ? "btn-primary" : "btn-ghost"}`}>All</Link>
          {used.map((cat) => (
            <Link key={cat.id} href={`/brands/${slug}?c=${cat.slug}`} className={`btn btn-sm ${active?.id === cat.id ? "btn-primary" : "btn-ghost"}`}>{cat.name}</Link>
          ))}
        </div>
      )}
      {list.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} brandName={brand.name} />)}</div>
      ) : <Empty>New {brand.name} stock is on its way. Call us on 01903 778828 for availability.</Empty>}
    </div>
  );
}
