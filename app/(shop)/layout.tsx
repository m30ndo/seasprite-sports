import Link from "next/link";
import { CartButton, CartProvider } from "@/components/cart";
import { Wordmark } from "@/components/ui";
import { LOGO_PATH, LOGO_VIEWBOX } from "@/components/logo-path";
import { getMenu } from "@/lib/catalog";
import { brandTagline, categoryName } from "@/lib/i18n/content";
import { SITE } from "@/lib/format";
import { LanguageSwitcher } from "@/components/language-switcher";
import { HeaderShell, MotionProvider, ScrollProgress } from "@/components/motion";
import { MobileMenu } from "@/components/mobile-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { THEME_COOKIE } from "@/lib/theme";
import { cookies } from "next/headers";
import { BadgePoundSterling, BriefcaseBusiness, CircleUserRound, Mail, MapPin, MessagesSquare, Phone, Search, Truck } from "lucide-react";
import { I18nProvider } from "@/lib/i18n/client";
import { MESSAGES } from "@/lib/i18n";
import { getT } from "@/lib/i18n/server";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [menu, t, jar] = await Promise.all([getMenu(), getT(), cookies()]);
  const theme = jar.get(THEME_COOKIE)?.value === "dark" ? "dark" : "light";
  const brands = menu.map((b) => ({ ...b, productCount: b.count }));
  const nav = menu.map((b) => ({ ...b, tagline: brandTagline(t.locale, b.slug, b.tagline) ?? "", collections: b.collections.map((c) => ({ ...c, name: categoryName(t.locale, c.slug, c.name) })) }));
  return (
    <I18nProvider locale={t.locale} messages={MESSAGES[t.locale]}>
    <CartProvider>
    <MotionProvider>
    <div className="shop min-h-dvh" data-theme={theme}>
      <ScrollProgress />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-panel focus:px-4 focus:py-2">{t("ui.skip")}</a>
      <div className="perk-ticker relative overflow-hidden bg-[#0e1b4d] text-white">
        <ul className="marquee-track flex w-max items-center py-2.5 text-[13px] font-bold uppercase tracking-[.16em]">
          {[0, 1, 2, 3].flatMap((copy) => ([[Truck, t("ui.perkShipping")], [BadgePoundSterling, t("ui.perkPrice")], [MessagesSquare, t("ui.perkRiders")]] as const).map(([Icon, label], i) => (
            <li key={`${copy}-${i}`} aria-hidden={copy > 0 || undefined} className="flex items-center gap-2.5 px-8 whitespace-nowrap">
              <Icon className="size-4 text-[#05b1c5]" aria-hidden />{label}<span className="ml-14 size-1 rounded-full bg-white/40" aria-hidden />
            </li>
          )))}
        </ul>
      </div>
      <HeaderShell>
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-3 lg:gap-6">
          <Link href="/" className="shrink-0 text-[1.85rem] sm:text-[1.9rem]" aria-label="Seasprite home"><span className="logo-shine relative inline-block"><Wordmark className="text-ocean! [[data-theme=dark]_&]:text-white!" /><span aria-hidden className="logo-shine-sweep" /></span></Link>
          <nav aria-label={t("footer.shop")} className="hidden xl:block">
            <ul className="brand-nav flex items-center">
              {nav.filter((b) => b.count > 0).map((b) => (
                <li key={b.id}>
                  <Link href={`/brands/${b.slug}`} className="nav-top block whitespace-nowrap">{b.name}</Link>
                  {b.collections.length > 1 && (
                    <div className="brand-drop">
                      <ul className="brand-drop-panel">
                        <li><Link href={`/brands/${b.slug}`} className="flex items-center justify-between gap-6 rounded-xl px-3.5 py-2.5 text-sm font-bold text-ink hover:bg-accent/10 hover:text-accent">{t("brand.all")} <span className="tnum text-xs text-ink/50">{b.count}</span></Link></li>
                        {b.collections.filter((c) => c.count > 0).map((c) => (
                          <li key={c.slug}><Link href={`/brands/${b.slug}?c=${c.slug}`} className="flex items-center justify-between gap-6 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink/80 hover:bg-accent/10 hover:text-accent">{c.name} <span className="tnum text-xs text-ink/50">{c.count}</span></Link></li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-0.5 text-sm font-semibold sm:gap-1">
            <form action="/search" className="relative hidden 2xl:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink/65" aria-hidden />
              <input name="q" placeholder={t("header.search")} className="w-44 rounded-full bg-ink/[.07] py-2.5 pl-10 pr-4 text-ink placeholder:text-ink/65 outline-none ring-1 ring-transparent transition-[width,box-shadow] duration-300 focus:w-72 focus:ring-accent" aria-label={t("header.search")} />
            </form>
            <Link href="/search" className="hidden size-10 place-items-center rounded-full hover:bg-ink/10 sm:grid 2xl:hidden" aria-label={t("header.search")}><Search className="size-5" /></Link>
            <Link href="/trade" className="hidden items-center gap-2 rounded-full px-3 py-2 hover:bg-ink/10 md:inline-flex"><BriefcaseBusiness className="size-[18px]" aria-hidden />{t("header.trade")}</Link>
            <Link href="/account" className="hidden size-10 place-items-center rounded-full hover:bg-ink/10 sm:grid" aria-label={t("header.account")}><CircleUserRound className="size-5" aria-hidden /></Link>
            <CartButton label={t("header.basket")} />
            <div className="hidden sm:block"><ThemeToggle initial={theme} labels={{ light: t("header.lightMode"), dark: t("header.darkMode") }} /></div>
            <div className="ml-1 hidden sm:block"><LanguageSwitcher /></div>
            <MobileMenu brands={nav} contact={{ phone: SITE.phone, email: SITE.tradeEmail, address: SITE.address }}
              extras={<><ThemeToggle initial={theme} labels={{ light: t("header.lightMode"), dark: t("header.darkMode") }} /><LanguageSwitcher /></>} />
          </div>
        </div>
      </HeaderShell>
      <main id="main" className="min-h-[60vh]">{children}</main>
      <div className="footer-wave relative mt-28 h-14 overflow-hidden md:h-24" aria-hidden>
        <svg className="wave-layer absolute bottom-0 left-0 h-full w-[1680px] md:w-[max(2880px,200%)] [--d:18s]" viewBox="0 0 2880 96" preserveAspectRatio="none"><path fill="#05b1c5" opacity=".45" d="M0 40 Q180 4 360 40 T720 40 T1080 40 T1440 40 T1800 40 T2160 40 T2520 40 T2880 40 V96 H0 Z" transform="translate(0 -14)" /></svg>
        <svg className="wave-layer absolute bottom-0 left-0 h-full w-[1680px] md:w-[max(2880px,200%)] [--d:11s] [animation-direction:reverse]" viewBox="0 0 2880 96" preserveAspectRatio="none"><path fill="#05b1c5" d="M0 40 Q180 4 360 40 T720 40 T1080 40 T1440 40 T1800 40 T2160 40 T2520 40 T2880 40 V96 H0 Z" transform="translate(0 6)" /></svg>
        <svg className="wave-layer absolute bottom-0 left-0 h-full w-[1680px] md:w-[max(2880px,200%)] [--d:26s]" viewBox="0 0 2880 96" preserveAspectRatio="none"><path fill="#03203e" d="M0 40 Q180 4 360 40 T720 40 T1080 40 T1440 40 T1800 40 T2160 40 T2520 40 T2880 40 V96 H0 Z" transform="translate(0 30)" /></svg>
      </div>
      <footer data-theme="dark" className="relative -mt-px overflow-hidden bg-[#03203e] text-ink/75">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-10 pt-14 md:grid-cols-12">
          <div className="md:col-span-4">
            <Wordmark className="text-3xl text-ink!" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed">{t("footer.about")}</p>
            
          </div>
          <div className="text-sm md:col-span-3">
            <p className="eyebrow text-surf">{t("footer.shop")}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 md:grid-cols-1">
              {brands.map((b) => <li key={b.id}><Link href={`/brands/${b.slug}`} className="link-u hover:text-ink">{b.name}</Link></li>)}
              <li><Link href="/build-repair" className="link-u hover:text-ink">Build & repair</Link></li>
            </ul>
          </div>
          <div className="text-sm md:col-span-2">
            <p className="eyebrow text-surf">{t("footer.trade")}</p>
            <ul className="mt-4 space-y-2">
              <li><Link href="/about" className="link-u hover:text-ink">About us</Link></li>
              <li><Link href="/trade" className="link-u hover:text-ink">{t("footer.tradePortal")}</Link></li>
              <li><Link href="/trade/apply" className="link-u hover:text-ink">{t("footer.openTradeAccount")}</Link></li>
              <li><Link href="/trade/api" className="link-u hover:text-ink">{t("footer.stockApi")}</Link></li>
            </ul>
          </div>
          <div className="text-sm md:col-span-3">
            <p className="eyebrow text-surf">{t("footer.talkToUs")}</p>
            <ul className="mt-4 space-y-3">
              <li><a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-ink"><Phone className="size-4 text-surf" aria-hidden />{SITE.phone}</a></li>
              <li><a href={`mailto:${SITE.tradeEmail}`} className="inline-flex items-center gap-2 hover:text-ink"><Mail className="size-4 text-surf" aria-hidden />{SITE.tradeEmail}</a></li>
              <li className="flex gap-2 text-ink/70"><MapPin className="mt-0.5 size-4 shrink-0 text-surf" aria-hidden />{SITE.address}</li>
            </ul>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-5 pb-6"><div aria-hidden className="footer-mark pointer-events-none aspect-[var(--logo-ar)] w-full select-none" style={{ ["--logo-ar" as string]: LOGO_VIEWBOX.split(" ").slice(2).join(" / ") }} /></div>
        <div className="border-t border-ink/10"><div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-5 py-5 text-center text-xs text-ink/65 md:flex-row md:justify-between md:text-left"><p>© {new Date().getFullYear()} Seasprite Ltd</p><p>Design &amp; Build by <a href="https://www.distinktivedesign.co.uk" target="_blank" rel="noopener" className="font-semibold text-ink/80 underline-offset-4 hover:text-surf hover:underline">Distinktive Design</a></p></div></div>
      </footer>
    </div>
    </MotionProvider>
    </CartProvider>
    </I18nProvider>
  );
}
