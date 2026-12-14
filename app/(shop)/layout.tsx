import Link from "next/link";
import { CartCount, CartProvider } from "@/components/cart";
import { Wordmark } from "@/components/ui";
import { getBrandsWithCounts } from "@/lib/catalog";
import { SITE } from "@/lib/format";
import { LanguageSwitcher } from "@/components/language-switcher";
import { MotionProvider } from "@/components/motion";
import { BrandNav } from "@/components/shop-nav";
import { BadgePoundSterling, BriefcaseBusiness, CircleUserRound, Mail, MapPin, Phone, Search, ShoppingBag, Truck } from "lucide-react";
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
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">{t("ui.skip")}</a>
      <div className="relative overflow-hidden bg-deep text-[13px] font-medium text-white/90">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-4 py-2">
          <span className="inline-flex items-center gap-2"><Truck className="size-4 text-sun" aria-hidden />{t("ui.perkShipping")}</span>
          <span className="hidden items-center gap-2 sm:inline-flex"><BadgePoundSterling className="size-4 text-sun" aria-hidden />{t("ui.perkPrice")}</span>
          <span className="hidden items-center gap-2 md:inline-flex"><span className="dot-live" aria-hidden />{t("ui.liveStock")}</span>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-line/70 bg-white/85 backdrop-blur-md supports-[backdrop-filter]:bg-white/70">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-3.5 md:gap-6">
          <Link href="/" className="shrink-0 text-[1.2rem] sm:text-2xl md:text-[1.75rem]" aria-label="Seasprite home"><Wordmark /></Link>
          <form action="/search" className="relative ml-auto hidden flex-1 md:block md:max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-navy/40" aria-hidden />
            <input name="q" placeholder={t("header.searchPlaceholder")} className="input rounded-full! border-transparent! bg-foam! py-2.5! pl-10! transition focus:bg-white!" aria-label={t("header.search")} />
          </form>
          <nav className="ml-auto flex items-center gap-0.5 text-sm font-semibold sm:gap-1 md:ml-0">
            <Link href="/search" className="grid size-9 place-items-center rounded-full hover:bg-foam md:hidden" aria-label={t("header.search")}><Search className="size-5" /></Link>
            <Link href="/trade" className="hidden items-center gap-2 rounded-full px-3 py-2 hover:bg-foam sm:inline-flex"><BriefcaseBusiness className="size-[18px]" aria-hidden />{t("header.trade")}</Link>
            <Link href="/account" className="inline-flex items-center gap-2 rounded-full p-2 hover:bg-foam sm:px-3" aria-label={t("header.account")}><CircleUserRound className="size-5" aria-hidden /><span className="hidden lg:inline">{t("header.account")}</span></Link>
            <Link href="/basket" className="relative inline-flex items-center gap-2 rounded-full bg-navy px-3 py-2 text-white sm:px-4 transition hover:bg-ocean" aria-label={t("header.basket")}><ShoppingBag className="size-[18px]" aria-hidden /><span className="hidden sm:inline">{t("header.basket")}</span><CartCount /></Link>
            <div className="ml-1"><LanguageSwitcher /></div>
          </nav>
        </div>
        <BrandNav brands={brands.map((b) => ({ id: b.id, slug: b.slug, name: b.name }))} clearance={t("common.clearance")} label={t("header.brands")} />
      </header>
      <main id="main" className="min-h-[60vh]">{children}</main>
      <footer className="relative mt-28 overflow-hidden bg-deep text-white/75">
        <svg className="absolute -top-px left-0 w-full text-white" viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden><path fill="currentColor" d="M0 0 H1440 V18 C 1200 48 960 0 720 22 S 240 44 0 16 Z" /></svg>
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-10 pt-24 md:grid-cols-12">
          <div className="md:col-span-4">
            <Wordmark className="text-3xl text-white!" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed">{t("footer.about")}</p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white"><span className="dot-live" aria-hidden />{t("ui.liveStock")}</p>
          </div>
          <div className="text-sm md:col-span-3">
            <p className="eyebrow text-sun">{t("footer.shop")}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 md:grid-cols-1">
              {brands.map((b) => <li key={b.id}><Link href={`/brands/${b.slug}`} className="link-u hover:text-white">{b.name}</Link></li>)}
            </ul>
          </div>
          <div className="text-sm md:col-span-2">
            <p className="eyebrow text-sun">{t("footer.trade")}</p>
            <ul className="mt-4 space-y-2">
              <li><Link href="/trade" className="link-u hover:text-white">{t("footer.tradePortal")}</Link></li>
              <li><Link href="/trade/apply" className="link-u hover:text-white">{t("footer.openTradeAccount")}</Link></li>
              <li><Link href="/trade/api" className="link-u hover:text-white">{t("footer.stockApi")}</Link></li>
            </ul>
          </div>
          <div className="text-sm md:col-span-3">
            <p className="eyebrow text-sun">{t("footer.talkToUs")}</p>
            <ul className="mt-4 space-y-3">
              <li><a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-white"><Phone className="size-4 text-sun" aria-hidden />{SITE.phone}</a></li>
              <li><a href={`mailto:${SITE.tradeEmail}`} className="inline-flex items-center gap-2 hover:text-white"><Mail className="size-4 text-sun" aria-hidden />{SITE.tradeEmail}</a></li>
              <li className="flex gap-2 text-white/55"><MapPin className="mt-0.5 size-4 shrink-0 text-sun" aria-hidden />{SITE.address}</li>
            </ul>
          </div>
        </div>
        <svg aria-hidden className="pointer-events-none mx-auto block w-full max-w-7xl select-none px-5 text-white/[.045]" viewBox="0 0 1000 150"><text x="0" y="140" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="currentColor" className="wordmark" style={{ fontSize: 170 }}>SEASPRITE</text></svg>
        <p className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/45">© {new Date().getFullYear()} Seasprite Ltd</p>
      </footer>
    </MotionProvider>
    </CartProvider>
    </I18nProvider>
  );
}
