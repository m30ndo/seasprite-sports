import Link from "next/link";
import { Search } from "lucide-react";
import { CategoryGlyph } from "@/components/art";

/** Compact page header used on every admin page. */
export function AdminTitle({ title, sub, icon, children }: { title: string; sub?: React.ReactNode; icon?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        {icon && <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-deep text-sun shadow-[0_8px_24px_-12px_rgba(3,32,62,.6)]">{icon}</span>}
        <div>
          <h1 className="display text-[2.1rem] leading-none">{title}</h1>
          {sub && <p className="mt-1.5 text-sm text-navy/70">{sub}</p>}
        </div>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

/** White bar holding search and filters above a table. */
export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="admin-toolbar mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-line/80 bg-white p-2.5">{children}</div>;
}

export function SearchField({ name = "q", value, placeholder = "Search", hidden = {} }: { name?: string; value?: string; placeholder?: string; hidden?: Record<string, string | undefined> }) {
  return (
    <form className="relative min-w-[220px] flex-1 sm:max-w-xs" role="search">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-navy/55" aria-hidden />
      <input name={name} defaultValue={value} placeholder={placeholder} aria-label={placeholder} className="input rounded-xl! border-transparent! bg-foam! py-2! pl-9!" />
      {Object.entries(hidden).map(([k, v]) => v ? <input key={k} type="hidden" name={k} value={v} /> : null)}
    </form>
  );
}

/** Segmented control made of links; each option can carry a count. */
export function Segmented({ options, label }: { options: { href: string; label: string; on: boolean; count?: number }[]; label: string }) {
  return (
    <nav aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-foam p-1 [scrollbar-width:none]">
      {options.map((o) => (
        <Link key={o.href + o.label} href={o.href} aria-current={o.on ? "true" : undefined}
          className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition ${o.on ? "bg-white text-navy shadow-[0_1px_3px_rgba(14,27,77,.15)]" : "text-navy/70 hover:text-navy"}`}>
          {o.label}
          {o.count !== undefined && <span className={`tnum rounded-md px-1.5 text-xs ${o.on ? "bg-ocean text-white" : "bg-navy/8 text-navy/70"}`}>{o.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

/** Small square product picture, or the category glyph when there's no photo. */
export function Thumb({ src, category, size = "size-11" }: { src?: string | null; category?: string | null; size?: string }) {
  const photo = src && src !== "none" ? src : null;
  return (
    <span className={`${size} grid shrink-0 place-items-center overflow-hidden rounded-xl border border-line/70 bg-white`}>
      {photo
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={photo} alt="" loading="lazy" className="size-full object-contain p-1" />
        : <CategoryGlyph slug={category} className="size-2/3 text-ocean/45" />}
    </span>
  );
}

/** Round initials badge for people and businesses. */
export function Avatar({ name, tone = "ocean" }: { name?: string | null; tone?: "ocean" | "navy" | "sun" }) {
  const initials = (name ?? "?").split(/[\s@.&-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  const cls = tone === "navy" ? "bg-navy text-white" : tone === "sun" ? "bg-sun text-navy" : "bg-ocean/10 text-ocean";
  return <span className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold ${cls}`} aria-hidden>{initials}</span>;
}

/** Card wrapper for a table, with optional footer. */
export function TableCard({ children, footer, empty }: { children: React.ReactNode; footer?: React.ReactNode; empty?: React.ReactNode }) {
  return (
    <div className="card admin-table overflow-hidden">
      <div className="overflow-x-auto">{children}</div>
      {empty}
      {footer && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-mist px-4 py-3 text-sm text-navy/70">{footer}</div>}
    </div>
  );
}

export function EmptyRow({ icon, title, text }: { icon: React.ReactNode; title: string; text?: string }) {
  return (
    <div className="grid place-items-center gap-2 px-6 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-foam text-ocean">{icon}</span>
      <p className="mt-2 font-bold">{title}</p>
      {text && <p className="max-w-sm text-sm text-navy/70">{text}</p>}
    </div>
  );
}

/** Previous / next page links. `href(page)` builds the link. */
export function Pager({ page, pages, total, per, href }: { page: number; pages: number; total: number; per: number; href: (p: number) => string }) {
  const from = total ? (page - 1) * per + 1 : 0, to = Math.min(total, page * per);
  return (
    <>
      <span className="tnum">Showing {from}–{to} of {total}</span>
      {pages > 1 && (
        <span className="flex items-center gap-1">
          {page > 1 ? <Link href={href(page - 1)} className="btn btn-ghost btn-sm bg-white">Previous</Link> : <span className="btn btn-ghost btn-sm opacity-40" aria-disabled>Previous</span>}
          <span className="tnum px-2">Page {page} of {pages}</span>
          {page < pages ? <Link href={href(page + 1)} className="btn btn-ghost btn-sm bg-white">Next</Link> : <span className="btn btn-ghost btn-sm opacity-40" aria-disabled>Next</span>}
        </span>
      )}
    </>
  );
}

export function Dot({ cls }: { cls: string }) {
  return <span className={`inline-block size-2 rounded-full ${cls}`} aria-hidden />;
}

/** Brand filter as a row of logo tiles with counts. Scrolls sideways on small screens. */
export function BrandPicker({ brands, allHref, allCount, label = "Brand" }: { label?: string; allHref: string; allCount: number; brands: { slug: string; name: string; logo_url?: string | null; href: string; on: boolean; count: number; alert?: number }[] }) {
  const none = !brands.some((b) => b.on);
  const tile = (on: boolean) => `relative flex h-[76px] w-36 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl border px-3 transition ${on ? "border-ocean bg-white shadow-[0_0_0_3px_rgba(0,79,159,.15)]" : "border-line/80 bg-white hover:border-ocean/40"}`;
  return (
    <nav aria-label={label} className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pt-1 pb-2 [scrollbar-width:thin]">
      <Link href={allHref} aria-current={none ? "true" : undefined} className={tile(none)}>
        <span className="display text-lg leading-none">All brands</span>
        <span className="tnum text-xs text-navy/70">{allCount}</span>
      </Link>
      {brands.map((b) => (
        <Link key={b.slug} href={b.href} aria-current={b.on ? "true" : undefined} aria-label={`${b.name}, ${b.count}`} className={tile(b.on)}>
          {b.logo_url?.startsWith("http")
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={b.logo_url} alt="" className={`h-7 max-w-[100px] object-contain ${b.on ? "" : "opacity-80 grayscale"}`} />
            : <span className="display line-clamp-2 text-center text-lg leading-none">{b.name}</span>}
          <span className="tnum text-xs text-navy/70">{b.count}</span>
          {!!b.alert && <span className="tnum absolute top-1.5 right-1.5 grid min-w-5 place-items-center rounded-full bg-coral/12 px-1 text-[10px] font-bold text-coral" title={`${b.alert} low or out`}>{b.alert}</span>}
        </Link>
      ))}
    </nav>
  );
}
