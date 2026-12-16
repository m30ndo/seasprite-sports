"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m } from "motion/react";
import {
  ArrowUpRight, BriefcaseBusiness, Hammer, ChevronDown, CircleUserRound, Mail, MapPin, Menu, Phone, Search, ShoppingBag, Store, Tag, X,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import { CategoryGlyph } from "./art";
import { Wordmark } from "./ui";
export type NavBrand = { id: string; slug: string; name: string; tagline: string; count: number; collections: { slug: string; name: string; count: number }[] };

const ease = [0.22, 1, 0.36, 1] as const;
const list = { hidden: {}, show: { transition: { staggerChildren: 0.045, delayChildren: 0.12 } } };
const item = { hidden: { opacity: 0, x: 24 }, show: { opacity: 1, x: 0, transition: { duration: 0.35, ease } } };

type Contact = { phone: string; email: string; address: string };

/** Phone menu: slides in from the right, grouped into sections with icons. */
export function MobileMenu({ brands, contact, extras }: { brands: NavBrand[]; contact: Contact; extras?: React.ReactNode }) {
  const { t } = useI18n();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [brand, setBrand] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);

  const quick = [
    { href: "/clearance", label: t("common.clearance"), Icon: Tag, tone: "bg-coral text-white" },
    { href: "/build-repair", label: "Build & repair", Icon: Hammer, tone: "border border-line bg-panel/75 backdrop-blur-md text-navy" },
    { href: "/trade", label: t("header.trade"), Icon: BriefcaseBusiness, tone: "border border-line bg-panel/75 backdrop-blur-md text-navy" },
    { href: "/account", label: t("header.account"), Icon: CircleUserRound, tone: "border border-line bg-panel/75 backdrop-blur-md text-navy" },
    { href: "/basket", label: t("header.basket"), Icon: ShoppingBag, tone: "border border-line bg-panel/75 backdrop-blur-md text-navy" },
  ];

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="-mr-2 ml-1 grid size-11 cursor-pointer place-items-center text-ink transition hover:text-accent" aria-label={t("header.menu")} aria-expanded={open}>
        <Menu className="size-8" strokeWidth={2.25} aria-hidden />
      </button>
      {mounted && createPortal(
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t("header.menu")}>
              <m.button type="button" aria-label={t("header.closeMenu")} onClick={() => setOpen(false)}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                className="absolute inset-0 bg-[#020c18]/60 backdrop-blur-sm" />
              <m.aside initial={wide ? { opacity: 0, y: -24 } : { x: "100%" }} animate={wide ? { opacity: 1, y: 0 } : { x: 0 }}
                exit={wide ? { opacity: 0, y: -16, transition: { duration: 0.2 } } : { x: "100%", transition: { duration: 0.25, ease } }} transition={{ duration: 0.45, ease }}
                className="fixed inset-0 h-dvh w-full overflow-hidden bg-page">
                <div aria-hidden className="menu-sea">
                  <span className="glow" /><span className="glow" />
                  <div className="waves">
                    <svg className="wave-layer absolute bottom-0 left-0 h-full w-[1680px] md:w-[max(2880px,200%)] [--d:18s]" viewBox="0 0 2880 96" preserveAspectRatio="none"><path fill="#05b1c5" opacity=".45" d="M0 40 Q180 4 360 40 T720 40 T1080 40 T1440 40 T1800 40 T2160 40 T2520 40 T2880 40 V96 H0 Z" transform="translate(0 -14)" /></svg>
                    <svg className="wave-layer absolute bottom-0 left-0 h-full w-[1680px] md:w-[max(2880px,200%)] [--d:11s] [animation-direction:reverse]" viewBox="0 0 2880 96" preserveAspectRatio="none"><path fill="#05b1c5" d="M0 40 Q180 4 360 40 T720 40 T1080 40 T1440 40 T1800 40 T2160 40 T2520 40 T2880 40 V96 H0 Z" transform="translate(0 6)" /></svg>
                    <svg className="wave-layer absolute bottom-0 left-0 h-full w-[1680px] md:w-[max(2880px,200%)] [--d:26s]" viewBox="0 0 2880 96" preserveAspectRatio="none"><path fill="#03203e" d="M0 40 Q180 4 360 40 T720 40 T1080 40 T1440 40 T1800 40 T2160 40 T2520 40 T2880 40 V96 H0 Z" transform="translate(0 30)" /></svg>
                  </div>
                </div>
                <div className="relative z-[1] flex h-full flex-col overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
                <div className="sticky top-0 z-10 border-b border-line/70 bg-page/60 backdrop-blur-xl"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
                  <Wordmark className="text-[1.05rem] sm:text-[1.35rem] text-ocean! [[data-theme=dark]_&]:text-white!" />
                  <div className="flex items-center gap-2">
                    {extras && <div className="flex items-center gap-1 rounded-full border border-line bg-panel/75 backdrop-blur-md py-1 pl-1 pr-1.5 text-navy">{extras}</div>}
                    <button type="button" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full bg-navy text-page transition hover:rotate-90" aria-label={t("header.closeMenu")}><X className="size-5" aria-hidden /></button>
                  </div>
                </div></div>

                {wide ? (
                <m.div variants={list} initial="hidden" animate="show" className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-12 gap-10 px-5 pb-32 pt-10">
                  <div className="col-span-4 flex flex-col gap-6">
                    <m.form variants={item} action="/search" className="relative">
                      <Search className="pointer-events-none absolute left-4 top-1/2 z-10 size-5 -translate-y-1/2 text-navy/65" aria-hidden />
                      <input name="q" autoFocus placeholder={t("header.searchPlaceholder")} aria-label={t("header.search")} className="w-full rounded-2xl border border-line bg-panel/75 backdrop-blur-md py-4 pl-12 pr-4 text-lg text-navy outline-none placeholder:text-navy/65 focus:ring-2 focus:ring-accent" />
                    </m.form>
                    <m.div variants={item} className="grid grid-cols-2 gap-3">
                      {quick.map(({ href, label, Icon, tone }, i) => (
                        <Link key={href} href={href} style={{ ["--sheen-delay" as string]: `${0.45 + i * 0.08}s` }} className={`sheen sheen-intro flex items-center gap-3 rounded-2xl px-4 py-4 text-lg font-semibold transition hover:-translate-y-0.5 active:scale-[.98] ${tone}`}>
                          <Icon className="size-5 shrink-0" aria-hidden />{label}
                        </Link>
                      ))}
                    </m.div>
                    <m.div variants={item}>
                      <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-navy/70"><Phone className="size-4 text-accent" aria-hidden />{t("footer.talkToUs")}</p>
                      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel/75 backdrop-blur-md text-sm">
                        <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="sheen flex items-center gap-3 px-4 py-3.5 font-semibold text-navy hover:text-accent"><Phone className="size-4 text-accent" aria-hidden />{contact.phone}</a>
                        <a href={`mailto:${contact.email}`} className="sheen flex items-center gap-3 px-4 py-3.5 font-semibold text-navy hover:text-accent"><Mail className="size-4 text-accent" aria-hidden />{contact.email}</a>
                        <p className="flex items-start gap-3 px-4 py-3.5 text-navy/72"><MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />{contact.address}</p>
                      </div>
                    </m.div>
                    
                  </div>
                  <div className="col-span-8">
                    <m.p variants={item} className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-navy/70"><Store className="size-4 text-accent" aria-hidden />{t("header.brands")}</m.p>
                    <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
                      {brands.map((b) => (
                        <m.div key={b.id} variants={item} className="sheen flex flex-col rounded-3xl border border-line bg-panel/75 backdrop-blur-md p-5 transition hover:border-accent/50 hover:shadow-[0_20px_40px_-24px_rgba(3,32,62,.35)]">
                          <Link href={`/brands/${b.slug}`} className="group flex items-baseline justify-between gap-3">
                            <span className="display-i text-4xl text-navy transition group-hover:text-accent">{b.name}</span>
                            <ArrowUpRight className="size-5 shrink-0 text-navy/65 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
                          </Link>
                          <ul className="mt-3 flex flex-wrap gap-1.5">
                            {b.collections.map((c) => (
                              <li key={c.slug}>
                                <Link href={`/brands/${b.slug}?c=${c.slug}`} className="sheen flex items-center gap-1.5 rounded-full bg-foam py-1 pl-1.5 pr-3 text-sm font-semibold text-navy transition hover:bg-accent hover:text-on-accent">
                                  <CategoryGlyph slug={c.slug} className="size-5 shrink-0" />{c.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </m.div>
                      ))}
                    </div>
                  </div>
                </m.div>
                ) : (
                <m.div variants={list} initial="hidden" animate="show" className="mx-auto flex w-full max-w-2xl flex-col gap-7 px-5 pb-24 pt-5">
                  <m.form variants={item} action="/search" className="relative">
                    <Search className="pointer-events-none absolute left-4 top-1/2 z-10 size-4 -translate-y-1/2 text-navy/65" aria-hidden />
                    <input name="q" placeholder={t("header.searchPlaceholder")} aria-label={t("header.search")} className="w-full rounded-2xl border border-line bg-panel/75 backdrop-blur-md py-3.5 pl-11 pr-4 text-navy outline-none placeholder:text-navy/65 focus:ring-2 focus:ring-accent" />
                  </m.form>

                  <m.div variants={item} className="grid grid-cols-2 gap-2.5">
                    {quick.map(({ href, label, Icon, tone }, i) => (
                      <Link key={href} href={href} style={{ ["--sheen-delay" as string]: `${0.45 + i * 0.08}s` }} className={`sheen sheen-intro flex items-center gap-3 rounded-2xl px-4 py-3.5 font-semibold transition active:scale-[.98] ${tone}`}>
                        <Icon className="size-5 shrink-0" aria-hidden />{label}
                      </Link>
                    ))}
                  </m.div>

                  <section>
                    <m.p variants={item} className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-navy/70"><Store className="size-4 text-accent" aria-hidden />{t("header.brands")}</m.p>
                    <ul className="overflow-hidden rounded-2xl border border-line bg-panel/75 backdrop-blur-md">
                      {brands.map((b) => {
                        const on = brand === b.slug;
                        return (
                          <m.li key={b.id} variants={item} className="border-b border-line last:border-b-0">
                            <button type="button" onClick={() => setBrand(on ? null : b.slug)} aria-expanded={on}
                              className="sheen flex w-full items-center gap-3 px-4 py-3.5 text-left">
                              <span className="display-i flex-1 text-3xl text-navy">{b.name}</span>
                              <span className="tnum rounded-full bg-foam px-2 py-0.5 text-xs font-bold text-navy/72">{b.count}</span>
                              <ChevronDown className={`size-5 text-navy/65 transition-transform duration-300 ${on ? "rotate-180 text-accent" : ""}`} aria-hidden />
                            </button>
                            <AnimatePresence initial={false}>
                              {on && (
                                <m.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden">
                                  <div className="grid grid-cols-2 gap-2 px-4 pb-4">
                                    <Link href={`/brands/${b.slug}`} className="sheen col-span-2 flex items-center justify-between rounded-xl bg-accent px-4 py-3 font-semibold text-on-accent">{t("header.shopAll", { brand: b.name })}<ArrowUpRight className="size-4" aria-hidden /></Link>
                                    {b.collections.map((c) => (
                                      <Link key={c.slug} href={`/brands/${b.slug}?c=${c.slug}`} className="sheen flex items-center gap-2.5 rounded-xl bg-foam p-2.5 text-sm font-semibold text-navy transition active:scale-[.98]">
                                        <CategoryGlyph slug={c.slug} className="size-7 shrink-0 text-accent" /><span className="leading-tight">{c.name}</span>
                                      </Link>
                                    ))}
                                  </div>
                                </m.div>
                              )}
                            </AnimatePresence>
                          </m.li>
                        );
                      })}
                    </ul>
                  </section>

                  <section>
                    <m.p variants={item} className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-navy/70"><Phone className="size-4 text-accent" aria-hidden />{t("footer.talkToUs")}</m.p>
                    <m.div variants={item} className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel/75 backdrop-blur-md text-sm">
                      <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="sheen flex items-center gap-3 px-4 py-3.5 font-semibold text-navy"><Phone className="size-4 text-accent" aria-hidden />{contact.phone}</a>
                      <a href={`mailto:${contact.email}`} className="sheen flex items-center gap-3 px-4 py-3.5 font-semibold text-navy"><Mail className="size-4 text-accent" aria-hidden />{contact.email}</a>
                      <p className="flex items-start gap-3 px-4 py-3.5 text-navy/70"><MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />{contact.address}</p>
                    </m.div>
                  </section>

                  
                </m.div>
                )}
                </div>
              </m.aside>
            </div>
          )}
        </AnimatePresence>,
        document.querySelector(".shop") ?? document.body,
      )}
    </>
  );
}
