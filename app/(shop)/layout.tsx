import Link from "next/link";
import { CartCount, CartProvider } from "@/components/cart";
import { Wordmark } from "@/components/ui";
import { getBrandsWithCounts } from "@/lib/catalog";
import { SITE } from "@/lib/format";
import { LanguageSwitcher } from "@/components/language-switcher";
import { MotionProvider } from "@/components/motion";
import { I18nProvider } from "@/lib/i18n/client";
import { MESSAGES } from "@/lib/i18n";
import { getT } from "@/lib/i18n/server";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const brands = (await getBrandsWithCounts()).filter((b) => b.productCount > 0);
  const t = await getT();
  return (
    <I18nProvider locale={t.locale} messages={MESSAGES[t.locale]}>
    <CartProvider>
    <MotionProvider>
      <div className="bg-deep px-4 py-2 text-center text-[13px] font-medium text-white">
        {t("header.announcement")}
      </div>
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-4">
          <Link href="/" className="text-2xl md:text-[1.7rem]"><Wordmark /></Link>
          <form action="/search" className="ml-auto hidden md:block">
            <input name="q" placeholder={t("header.searchPlaceholder")} className="input w-72 rounded-full! py-2!" aria-label={t("header.search")} />
          </form>
          <nav className="ml-auto flex items-center gap-5 text-sm font-semibold md:ml-0">
            <Link href="/trade" className="hidden hover:text-ocean sm:block">{t("header.trade")}</Link>
            <Link href="/account" className="hover:text-ocean">{t("header.account")}</Link>
            <Link href="/basket" className="relative hover:text-ocean">{t("header.basket")}<CartCount /></Link>
            <LanguageSwitcher />
          </nav>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-5 pb-3 text-sm font-medium text-navy/80" aria-label={t("header.brands")}>
          {brands.map((b) => (
            <Link key={b.id} href={`/brands/${b.slug}`} className="whitespace-nowrap hover:text-ocean">{b.name}</Link>
          ))}
          <Link href="/clearance" className="whitespace-nowrap text-coral hover:text-ocean">{t("common.clearance")}</Link>
        </nav>
      </header>
      <main className="min-h-[60vh]">{children}</main>
      <footer className="mt-24 bg-deep text-white/80">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
          <div>
            <Wordmark className="text-2xl text-white!" />
            <p className="mt-3 text-sm">{t("footer.about")}</p>
          </div>
          <div className="text-sm">
            <p className="eyebrow text-white">{t("footer.shop")}</p>
            <ul className="mt-3 space-y-1.5">
              {brands.map((b) => <li key={b.id}><Link href={`/brands/${b.slug}`} className="hover:text-white">{b.name}</Link></li>)}
            </ul>
          </div>
          <div className="text-sm">
            <p className="eyebrow text-white">{t("footer.trade")}</p>
            <ul className="mt-3 space-y-1.5">
              <li><Link href="/trade" className="hover:text-white">{t("footer.tradePortal")}</Link></li>
              <li><Link href="/trade/apply" className="hover:text-white">{t("footer.openTradeAccount")}</Link></li>
              <li><Link href="/trade/api" className="hover:text-white">{t("footer.stockApi")}</Link></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="eyebrow text-white">{t("footer.talkToUs")}</p>
            <p className="mt-3">{SITE.phone}<br />{SITE.tradeEmail}</p>
            <p className="mt-3 text-white/60">{SITE.address}</p>
          </div>
        </div>
        <p className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/50">© {new Date().getFullYear()} Seasprite Ltd</p>
      </footer>
    </MotionProvider>
    </CartProvider>
    </I18nProvider>
  );
}
