"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m } from "motion/react";
import {
  ArrowUpRight, BriefcaseBusiness, ChevronDown, CircleUserRound, Mail, MapPin, Menu, Phone, Search, ShoppingBag, Store, Tag, X,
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
  useEffect(() => setMounted(true), []);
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
    { href: "/trade", label: t("header.trade"), Icon: BriefcaseBusiness, tone: "border border-line bg-panel text-navy" },
    { href: "/account", label: t("header.account"), Icon: CircleUserRound, tone: "border border-line bg-panel text-navy" },
    { href: "/basket", label: t("header.basket"), Icon: ShoppingBag, tone: "border border-line bg-panel text-navy" },
  ];

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="ml-1 grid size-11 cursor-pointer place-items-center rounded-full bg-navy text-page transition hover:bg-accent hover:text-on-accent" aria-label={t("header.menu")} aria-expanded={open}>
        <Menu className="size-6" aria-hidden />
      </button>
      {mounted && createPortal(
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t("header.menu")}>
              <m.button type="button" aria-label={t("header.closeMenu")} onClick={() => setOpen(false)}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                className="absolute inset-0 bg-[#020c18]/60 backdrop-blur-sm" />
              <m.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%", transition: { duration: 0.25, ease } }} transition={{ duration: 0.45, ease }}
                className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col sm:max-w-lg overflow-y-auto bg-page shadow-2xl">
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-page/90 px-5 py-3.5 backdrop-blur">
                  <Wordmark className="text-[1.35rem] text-ocean! [[data-theme=dark]_&]:text-white!" />
                  <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full bg-foam text-navy transition hover:rotate-90" aria-label={t("header.closeMenu")}><X className="size-5" aria-hidden /></button>
                </div>

                <m.div variants={list} initial="hidden" animate="show" className="flex flex-col gap-7 px-5 pb-10 pt-5">
                  <m.form variants={item} action="/search" className="relative">
                    <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-navy/45" aria-hidden />
                    <input name="q" placeholder={t("header.searchPlaceholder")} aria-label={t("header.search")} className="w-full rounded-2xl border border-line bg-panel py-3.5 pl-11 pr-4 text-navy outline-none placeholder:text-navy/45 focus:ring-2 focus:ring-accent" />
                  </m.form>

                  <m.div variants={item} className="grid grid-cols-2 gap-2.5">
                    {quick.map(({ href, label, Icon, tone }) => (
                      <Link key={href} href={href} className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 font-semibold transition active:scale-[.98] ${tone}`}>
                        <Icon className="size-5 shrink-0" aria-hidden />{label}
                      </Link>
                    ))}
                  </m.div>

                  <section>
                    <m.p variants={item} className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-navy/50"><Store className="size-4 text-accent" aria-hidden />{t("header.brands")}</m.p>
                    <ul className="overflow-hidden rounded-2xl border border-line bg-panel">
                      {brands.map((b) => {
                        const on = brand === b.slug;
                        return (
                          <m.li key={b.id} variants={item} className="border-b border-line last:border-b-0">
                            <button type="button" onClick={() => setBrand(on ? null : b.slug)} aria-expanded={on}
                              className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
                              <span className="display-i flex-1 text-3xl text-navy">{b.name}</span>
                              <span className="tnum rounded-full bg-foam px-2 py-0.5 text-xs font-bold text-navy/60">{b.count}</span>
                              <ChevronDown className={`size-5 text-navy/45 transition-transform duration-300 ${on ? "rotate-180 text-accent" : ""}`} aria-hidden />
                            </button>
                            <AnimatePresence initial={false}>
                              {on && (
                                <m.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden">
                                  <div className="grid grid-cols-2 gap-2 px-4 pb-4">
                                    <Link href={`/brands/${b.slug}`} className="col-span-2 flex items-center justify-between rounded-xl bg-accent px-4 py-3 font-semibold text-on-accent">{t("header.shopAll", { brand: b.name })}<ArrowUpRight className="size-4" aria-hidden /></Link>
                                    {b.collections.map((c) => (
                                      <Link key={c.slug} href={`/brands/${b.slug}?c=${c.slug}`} className="flex items-center gap-2.5 rounded-xl bg-foam p-2.5 text-sm font-semibold text-navy">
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
                    <m.p variants={item} className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-navy/50"><Phone className="size-4 text-accent" aria-hidden />{t("footer.talkToUs")}</m.p>
                    <m.div variants={item} className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel text-sm">
                      <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 px-4 py-3.5 font-semibold text-navy"><Phone className="size-4 text-accent" aria-hidden />{contact.phone}</a>
                      <a href={`mailto:${contact.email}`} className="flex items-center gap-3 px-4 py-3.5 font-semibold text-navy"><Mail className="size-4 text-accent" aria-hidden />{contact.email}</a>
                      <p className="flex items-start gap-3 px-4 py-3.5 text-navy/70"><MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />{contact.address}</p>
                    </m.div>
                  </section>

                  {extras && <m.div variants={item} className="flex items-center justify-between rounded-2xl bg-foam px-4 py-2.5">{extras}</m.div>}
                </m.div>
              </m.aside>
            </div>
          )}
        </AnimatePresence>,
        document.querySelector(".shop") ?? document.body,
      )}
    </>
  );
}
