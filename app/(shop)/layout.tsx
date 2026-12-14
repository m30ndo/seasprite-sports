import Link from "next/link";
import { CartCount, CartProvider } from "@/components/cart";
import { Wordmark } from "@/components/ui";
import { LOGO_PATH, LOGO_VIEWBOX } from "@/components/logo-path";
import { getMenu } from "@/lib/catalog";
import { brandTagline, categoryName } from "@/lib/i18n/content";
import { SITE } from "@/lib/format";
import { LanguageSwitcher } from "@/components/language-switcher";
import { MotionProvider } from "@/components/motion";
import { MegaNav } from "@/components/mega-nav";
import { BadgePoundSterling, BriefcaseBusiness, CircleUserRound, Mail, MapPin, Phone, Search, ShoppingBag, Truck } from "lucide-react";
import { I18nProvider } from "@/lib/i18n/client";
import { MESSAGES } from "@/lib/i18n";
import { getT } from "@/lib/i18n/server";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [menu, t] = await Promise.all([getMenu(), getT()]);
  const brands = menu.map((b) => ({ ...b, productCount: b.count }));
  const nav = menu.map((b) => ({ ...b, tagline: brandTagline(t.locale, b.slug, b.tagline) ?? "", collections: b.collections.map((c) => ({ ...c, name: categoryName(t.locale, c.slug, c.name) })) }));
  return (
    <I18nProvider locale={t.locale} messages={MESSAGES[t.locale]}>
    <CartProvider>
    <MotionProvider>
    <div className="shop min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">{t("ui.skip")}</a>
      <div className="relative overflow-hidden border-b border-white/5 bg-abyss text-[13px] font-medium tracking-wide text-white/75">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-4 py-2">
          <span className="inline-flex items-center gap-2"><Truck className="size-4 text-spray" aria-hidden />{t("ui.perkShipping")}</span>
          <span className="hidden items-center gap-2 sm:inline-flex"><BadgePoundSterling className="size-4 text-spray" aria-hidden />{t("ui.perkPrice")}</span>
          
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-white/[.06] bg-abyss/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-3 lg:gap-8">
          <Link href="/" className="shrink-0 text-[1.35rem] sm:text-[1.6rem]" aria-label="Seasprite home"><Wordmark className="text-white!" /></Link>
          <MegaNav brands={nav} />
          <div className="ml-auto flex items-center gap-0.5 text-sm font-semibold sm:gap-1">
            <form action="/search" className="relative hidden xl:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/45" aria-hidden />
              <input name="q" placeholder={t("header.search")} className="w-44 rounded-full bg-white/[.07] py-2.5 pl-10 pr-4 text-white placeholder:text-white/45 outline-none ring-1 ring-transparent transition-[width,box-shadow] duration-300 focus:w-72 focus:ring-spray" aria-label={t("header.search")} />
            </form>
            <Link href="/search" className="grid size-10 place-items-center rounded-full hover:bg-white/10 xl:hidden" aria-label={t("header.search")}><Search className="size-5" /></Link>
            <Link href="/trade" className="hidden items-center gap-2 rounded-full px-3 py-2 hover:bg-white/10 md:inline-flex"><BriefcaseBusiness className="size-[18px]" aria-hidden />{t("header.trade")}</Link>
            <Link href="/account" className="hidden size-10 place-items-center rounded-full hover:bg-white/10 sm:grid" aria-label={t("header.account")}><CircleUserRound className="size-5" aria-hidden /></Link>
            <Link href="/basket" className="relative inline-flex items-center gap-2 rounded-full bg-spray px-3 py-2 text-abyss transition hover:bg-white sm:px-4" aria-label={t("header.basket")}><ShoppingBag className="size-[18px]" aria-hidden /><span className="hidden sm:inline">{t("header.basket")}</span><CartCount /></Link>
            <div className="ml-1 hidden sm:block"><LanguageSwitcher /></div>
          </div>
        </div>
      </header>
      <main id="main" className="min-h-[60vh]">{children}</main>
      <footer className="relative mt-28 overflow-hidden bg-deep text-white/75">
        <svg className="absolute -top-px left-0 w-full text-abyss" viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden><path fill="currentColor" d="M0 0 H1440 V18 C 1200 48 960 0 720 22 S 240 44 0 16 Z" /></svg>
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-10 pt-24 md:grid-cols-12">
          <div className="md:col-span-4">
            <Wordmark className="text-3xl text-white!" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed">{t("footer.about")}</p>
            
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
        <svg aria-hidden className="pointer-events-none mx-auto block w-full max-w-7xl select-none px-5 pb-6 text-white/[.045]" viewBox={LOGO_VIEWBOX}><path fill="currentColor" fillRule="evenodd" d={LOGO_PATH} /></svg>
        <p className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/45">© {new Date().getFullYear()} Seasprite Ltd</p>
      </footer>
    </div>
    </MotionProvider>
    </CartProvider>
    </I18nProvider>
  );
}
