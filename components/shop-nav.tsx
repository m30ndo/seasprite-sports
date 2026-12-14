"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Brand row under the header, with the current brand underlined. */
export function BrandNav({ brands, clearance, label }: { brands: { id: string; slug: string; name: string }[]; clearance: string; label: string }) {
  const path = usePathname();
  return (
    <nav className="mx-auto flex max-w-7xl gap-7 overflow-x-auto px-5 pb-3 text-[15px] font-semibold uppercase tracking-[.08em] text-navy/60 font-[family-name:var(--font-display)] [scrollbar-width:none]" aria-label={label}>
      {brands.map((b) => {
        const on = path === `/brands/${b.slug}`;
        return <Link key={b.id} href={`/brands/${b.slug}`} aria-current={on ? "page" : undefined} className={`link-u whitespace-nowrap hover:text-white ${on ? "text-spray" : ""}`}>{b.name}</Link>;
      })}
      <Link href="/clearance" aria-current={path === "/clearance" ? "page" : undefined} className="link-u whitespace-nowrap text-coral">{clearance}</Link>
    </nav>
  );
}
