import Link from "next/link";
import { CartCount, CartProvider } from "@/components/cart";
import { Wordmark } from "@/components/ui";
import { getBrandsWithCounts } from "@/lib/catalog";
import { SITE } from "@/lib/format";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const brands = (await getBrandsWithCounts()).filter((b) => b.productCount > 0);
  return (
    <CartProvider>
      <div className="bg-deep px-4 py-2 text-center text-[13px] font-medium text-white">
        Free UK shipping on orders over £50 · Best price guarantee · Trade accounts welcome
      </div>
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-4">
          <Link href="/" className="text-2xl md:text-[1.7rem]"><Wordmark /></Link>
          <form action="/search" className="ml-auto hidden md:block">
            <input name="q" placeholder="Search sails, booms, boots…" className="input w-72 rounded-full! py-2!" aria-label="Search" />
          </form>
          <nav className="ml-auto flex items-center gap-5 text-sm font-semibold md:ml-0">
            <Link href="/trade" className="hidden hover:text-ocean sm:block">Trade</Link>
            <Link href="/account" className="hover:text-ocean">Account</Link>
            <Link href="/basket" className="relative hover:text-ocean">Basket<CartCount /></Link>
          </nav>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-5 pb-3 text-sm font-medium text-navy/80" aria-label="Brands">
          {brands.map((b) => (
            <Link key={b.id} href={`/brands/${b.slug}`} className="whitespace-nowrap hover:text-ocean">{b.name}</Link>
          ))}
          <Link href="/clearance" className="whitespace-nowrap text-coral hover:text-ocean">Clearance</Link>
        </nav>
      </header>
      <main className="min-h-[60vh]">{children}</main>
      <footer className="mt-24 bg-deep text-white/80">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
          <div>
            <Wordmark className="text-2xl text-white!" />
            <p className="mt-3 text-sm">Official UK distributor and brand ambassador for the best names in windsurf, wing and kite.</p>
          </div>
          <div className="text-sm">
            <p className="eyebrow text-white">Shop</p>
            <ul className="mt-3 space-y-1.5">
              {brands.map((b) => <li key={b.id}><Link href={`/brands/${b.slug}`} className="hover:text-white">{b.name}</Link></li>)}
            </ul>
          </div>
          <div className="text-sm">
            <p className="eyebrow text-white">Trade</p>
            <ul className="mt-3 space-y-1.5">
              <li><Link href="/trade" className="hover:text-white">Trade portal</Link></li>
              <li><Link href="/trade/apply" className="hover:text-white">Open a trade account</Link></li>
              <li><Link href="/trade/api" className="hover:text-white">Stock API for retailers</Link></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="eyebrow text-white">Talk to us</p>
            <p className="mt-3">{SITE.phone}<br />{SITE.tradeEmail}</p>
            <p className="mt-3 text-white/60">{SITE.address}</p>
          </div>
        </div>
        <p className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/50">© {new Date().getFullYear()} Seasprite Ltd</p>
      </footer>
    </CartProvider>
  );
}
