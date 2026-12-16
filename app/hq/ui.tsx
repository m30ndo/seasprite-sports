import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Top of every HQ screen: logo, a big title that rises in, and a soft glow behind. */
export function HqHeader({ title, sub, back, children }: { title: string; sub?: React.ReactNode; back?: string; children?: React.ReactNode }) {
  return (
    <header className="relative px-5 pt-[calc(env(safe-area-inset-top)+1.1rem)] pb-6">
      <div className="hq-in relative flex min-h-11 items-center justify-between">
        {back
          ? <Link href={back} className="-ml-1 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/[.07] px-3.5 text-sm font-semibold text-white/85 ring-1 ring-white/10 backdrop-blur active:scale-95"><ArrowLeft className="size-4" aria-hidden />Back</Link>
          : <span className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/seasprite-logo-white.svg" alt="Seasprite" className="h-3.5 w-auto" /><span className="rounded-md bg-sun px-1.5 py-px text-[10px] font-extrabold tracking-[.14em] text-[#0e1b4d]">HQ</span></span>}
        {children}
      </div>
      <h1 className="display mt-6 text-[2.6rem] leading-[.9] text-white [text-wrap:balance]"><span className="hero-word"><span>{title}</span></span></h1>
      {sub && <p className="hq-in mt-2 text-sm text-white/60 [--d:1]">{sub}</p>}
    </header>
  );
}

/** Glass panel. With href it becomes a tappable tile that presses in. */
export function Card({ children, className = "", href }: { children: React.ReactNode; className?: string; href?: string }) {
  const cls = `hq-card block p-4 ${className}`;
  return href ? <Link href={href} className={`${cls} hq-tap`}>{children}</Link> : <div className={cls}>{children}</div>;
}

export const K = ({ children }: { children: React.ReactNode }) => <p className="text-[10.5px] font-bold tracking-[.14em] text-white/50 uppercase">{children}</p>;

export function Section({ title, href, link, children }: { title: string; href?: string; link?: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <div className="mb-3 flex items-baseline justify-between px-1"><h2 className="display text-xl tracking-wide text-white">{title}</h2>{href && <Link href={href} className="text-sm font-bold text-surf">{link ?? "See all"} →</Link>}</div>
      {children}
    </section>
  );
}

/** Segmented control (To do / Shipped / All, stock filters). */
export function Segments({ items, label }: { items: { href: string; label: string; on: boolean }[]; label: string }) {
  return (
    <nav aria-label={label} className="hq-seg grid gap-1 p-1" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((i) => <Link key={i.href} href={i.href} aria-current={i.on ? "true" : undefined} className={`grid min-h-10 place-items-center rounded-[14px] text-sm font-bold transition ${i.on ? "bg-white text-[#020c18] shadow-[0_6px_20px_-8px_rgba(255,255,255,.6)]" : "text-white/60 active:bg-white/10"}`}>{i.label}</Link>)}
    </nav>
  );
}
