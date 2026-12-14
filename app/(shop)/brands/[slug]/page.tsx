import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrandPage } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { CardIn } from "@/components/motion";
import { PageTitle, Empty } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { brandTagline, categoryName } from "@/lib/i18n/content";

export const revalidate = 60;

export default async function BrandPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ c?: string }> }) {
  const { slug } = await params;
  const { c } = await searchParams;
  const data = await getBrandPage(slug);
  if (!data) notFound();
  const { brand, categories, products } = data;
  const t = await getT();
  const used = categories.filter((cat) => products.some((p) => p.category_id === cat.id));
  const active = used.find((cat) => cat.slug === c);
  const list = active ? products.filter((p) => p.category_id === active.id) : products;
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle eyebrow={brandTagline(t.locale, brand.slug, brand.tagline) ?? undefined} title={brand.name} />
      {used.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <Link href={`/brands/${slug}`} className={`btn btn-sm ${!active ? "btn-primary" : "btn-ghost"}`}>{t("brand.all")}</Link>
          {used.map((cat) => (
            <Link key={cat.id} href={`/brands/${slug}?c=${cat.slug}`} className={`btn btn-sm ${active?.id === cat.id ? "btn-primary" : "btn-ghost"}`}>{categoryName(t.locale, cat.slug, cat.name)}</Link>
          ))}
        </div>
      )}
      {list.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{list.map((p, i) => <CardIn key={p.id} index={i}><ProductCard p={p} brandName={brand.name} /></CardIn>)}</div>
      ) : <Empty>{t("brand.empty", { brand: brand.name })}</Empty>}
    </div>
  );
}
