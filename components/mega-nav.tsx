"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, Search, Tag, X, BriefcaseBusiness, CircleUserRound } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import { CategoryGlyph } from "./art";

export type NavBrand = { id: string; slug: string; name: string; tagline: string; count: number; collections: { slug: string; name: string; count: number }[] };

const ease = [0.22, 1, 0.36, 1] as const;

/** Desktop: "Brands" mega-menu + Clearance. Mobile: full-screen menu sheet. */
export function MegaNav({ brands }: { brands: NavBrand[] }) {
  const { t } = useI18n();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(brands[0]?.slug);
  const [sheet, setSheet] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { setOpen(false); setSheet(false); }, [path]);
  useEffect(() => {
    if (!open && !sheet) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setSheet(false); } };
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("mousedown", click);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("mousedown", click); };
  }, [open, sheet]);
  useEffect(() => { document.body.style.overflow = sheet ? "hidden" : ""; }, [sheet]);

  const hoverOpen = () => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), 80); };
  const hoverClose = () => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 160); };
  const current = brands.find((b) => b.slug === active) ?? brands[0];
  const onBrand = brands.find((b) => path === `/brands/${b.slug}`);

  return (
    <div ref={ref} className="contents">
      {/* desktop */}
      <nav className="hidden items-center gap-1 lg:flex" aria-label={t("header.brands")} onMouseLeave={hoverClose}>
        <button type="button" onMouseEnter={hoverOpen} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mega"
          className={`nav-top inline-flex items-center gap-1.5 ${open || onBrand ? "text-white" : ""}`}>
          {t("header.brands")}<ChevronDown className={`size-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
        {brands.slice(0, 3).map((b) => (
          <Link key={b.id} href={`/brands/${b.slug}`} aria-current={path === `/brands/${b.slug}` ? "page" : undefined} className="nav-top" onMouseEnter={hoverClose}>{b.name}</Link>
        ))}
        <Link href="/clearance" aria-current={path === "/clearance" ? "page" : undefined} onMouseEnter={hoverClose}
          className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-coral/15 px-3.5 py-1.5 font-[family-name:var(--font-display)] text-[15px] font-bold uppercase tracking-[.08em] text-coral ring-1 ring-coral/30 transition hover:bg-coral hover:text-white">
          <Tag className="size-3.5" aria-hidden />{t("common.clearance")}
        </Link>

        <AnimatePresence>
          {open && current && (
            <m.div id="mega" onMouseEnter={hoverOpen}
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }} transition={{ duration: 0.28, ease }}
              className="absolute inset-x-0 top-full border-b border-white/10 bg-[#030f1e] shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)] backdrop-blur-xl">
              <div className="mx-auto grid max-w-7xl grid-cols-12 gap-8 px-5 py-8">
                <ul className="col-span-3 -ml-3 space-y-0.5">
                  {brands.map((b) => (
                    <li key={b.id}>
                      <Link href={`/brands/${b.slug}`} onMouseEnter={() => setActive(b.slug)} onFocus={() => setActive(b.slug)}
                        className={`group flex items-center justify-between rounded-xl px-3 py-2.5 font-[family-name:var(--font-display)] text-xl font-bold uppercase tracking-wide transition ${b.slug === current.slug ? "bg-white/[.06] text-white" : "text-white/55 hover:text-white"}`}>
                        {b.name}
                        <span className={`tnum text-xs font-semibold tracking-normal ${b.slug === current.slug ? "text-spray" : "text-white/30"}`}>{b.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="col-span-6 border-l border-white/10 pl-8">
                  <p className="text-xs font-semibold uppercase tracking-[.2em] text-white/40">{t("header.collections")}</p>
                  <AnimatePresence mode="wait">
                    <m.ul key={current.slug} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.18 }}
                      className="mt-4 grid grid-cols-3 gap-3">
                      {current.collections.map((c) => (
                        <li key={c.slug}>
                          <Link href={`/brands/${current.slug}?c=${c.slug}`} className="group flex h-full flex-col gap-3 rounded-2xl border border-white/[.08] bg-white/[.03] p-4 transition hover:-translate-y-0.5 hover:border-spray/50 hover:bg-spray/[.06]">
                            <CategoryGlyph slug={c.slug} className="size-10 text-spray transition group-hover:drop-shadow-[0_0_10px_rgba(58,209,255,.6)]" />
                            <span className="font-semibold leading-tight text-white">{c.name}</span>
                            <span className="tnum mt-auto text-xs font-semibold text-white/45">{c.count}</span>
                          </Link>
                        </li>
                      ))}
                    </m.ul>
                  </AnimatePresence>
                </div>
                <Link href={`/brands/${current.slug}`} className="noise group relative col-span-3 flex min-h-64 flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br from-ocean/60 via-surface to-abyss p-6 ring-1 ring-white/10">
                  <span aria-hidden className="display-i outline-text pointer-events-none absolute -right-2 top-2 text-8xl leading-none text-spray/25">{current.name.split(" ")[0]}</span>
                  <p className="relative text-sm text-white/65">{current.tagline}</p>
                  <span className="relative mt-4 inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-bold uppercase text-white">
                    {t("header.shopAll", { brand: current.name })}
                    <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </nav>

      {/* mobile trigger */}
      <button type="button" onClick={() => setSheet(true)} className="grid size-10 place-items-center rounded-full hover:bg-white/10 lg:hidden" aria-label={t("header.menu")} aria-expanded={sheet}>
        <Menu className="size-6" aria-hidden />
      </button>

      {mounted && createPortal(<AnimatePresence>
        {sheet && (
          <m.div role="dialog" aria-modal="true" aria-label={t("header.menu")}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-abyss lg:hidden">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <span className="text-sm font-semibold uppercase tracking-[.2em] text-white/50">{t("header.menu")}</span>
              <button type="button" onClick={() => setSheet(false)} className="grid size-10 place-items-center rounded-full bg-white/10" aria-label={t("header.closeMenu")}><X className="size-5" aria-hidden /></button>
            </div>
            <form action="/search" className="relative mx-5 mt-5">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-white/40" aria-hidden />
              <input name="q" placeholder={t("header.searchPlaceholder")} aria-label={t("header.search")} className="w-full rounded-full bg-white/[.07] py-3.5 pl-11 pr-4 text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-spray" />
            </form>
            <ul className="mt-4 px-5">
              {brands.map((b, i) => (
                <m.li key={b.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i, duration: 0.3, ease }} className="border-b border-white/10">
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-4 [&::-webkit-details-marker]:hidden">
                      <span className="display-i text-4xl text-white">{b.name}</span>
                      <ChevronDown className="size-5 text-white/50 transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <div className="grid grid-cols-2 gap-2 pb-5">
                      <Link href={`/brands/${b.slug}`} className="col-span-2 flex items-center justify-between rounded-2xl bg-spray px-4 py-3 font-semibold text-abyss">{t("header.shopAll", { brand: b.name })}<ArrowUpRight className="size-4" aria-hidden /></Link>
                      {b.collections.map((c) => (
                        <Link key={c.slug} href={`/brands/${b.slug}?c=${c.slug}`} className="flex items-center gap-3 rounded-2xl bg-white/[.05] p-3 text-sm font-semibold text-white">
                          <CategoryGlyph slug={c.slug} className="size-7 shrink-0 text-spray" />{c.name}
                        </Link>
                      ))}
                    </div>
                  </details>
                </m.li>
              ))}
            </ul>
            <div className="mt-6 grid gap-3 px-5 pb-10">
              <Link href="/clearance" className="flex items-center justify-between rounded-2xl bg-coral px-5 py-4 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-white">{t("common.clearance")}<Tag className="size-5" aria-hidden /></Link>
              <div className="grid grid-cols-2 gap-3">
                <Link href="/trade" className="flex items-center gap-2 rounded-2xl bg-white/[.07] px-4 py-3.5 font-semibold text-white"><BriefcaseBusiness className="size-5 text-spray" aria-hidden />{t("header.trade")}</Link>
                <Link href="/account" className="flex items-center gap-2 rounded-2xl bg-white/[.07] px-4 py-3.5 font-semibold text-white"><CircleUserRound className="size-5 text-spray" aria-hidden />{t("header.account")}</Link>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>, document.querySelector(".shop") ?? document.body)}
    </div>
  );
}
