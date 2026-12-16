import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cookies } from "next/headers";
import { HqThemeToggle } from "./theme";
import { HQ_THEME_COOKIE } from "./theme-cookie";

/** Top of every HQ screen: logo or Back, the light/dark switch, and a big title that rises in. */
export async function HqHeader({ title, kicker, sub, back, children }: { title: string; kicker?: string; sub?: React.ReactNode; back?: string; children?: React.ReactNode }) {
  const theme = (await cookies()).get(HQ_THEME_COOKIE)?.value === "light" ? "light" : "dark";
  return (
    <header className="relative px-5 pt-[calc(env(safe-area-inset-top)+1rem)] pb-6">
      <div className="hq-in relative flex min-h-11 items-center justify-between gap-2">
        {back
          ? <Link href={back} className="hq-chip -ml-1 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold active:scale-95"><ArrowLeft className="size-4" aria-hidden />Back</Link>
          : <span className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/seasprite-logo-white.svg" alt="Seasprite" className="h-3.5 w-auto [[data-theme=light]_&]:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/seasprite-logo.svg" alt="Seasprite" className="hidden h-3.5 w-auto [[data-theme=light]_&]:block" />
            <span className="rounded-md bg-sun px-1.5 py-px text-[10px] font-extrabold tracking-[.14em] text-[#0e1b4d]">HQ</span></span>}
        <span className="flex items-center gap-2"><HqThemeToggle initial={theme} />{children}</span>
      </div>
      {kicker && <p className="hq-in mt-7 text-sm font-semibold text-ink/60 [--d:1]">{kicker}</p>}
      <h1 className={`display ${kicker ? "mt-1" : "mt-7"} text-[2.75rem] leading-[.9] [text-wrap:balance]`}><span className="hero-word"><span>{title}</span></span></h1>
      {sub && <p className="hq-in mt-2.5 text-sm text-ink/60 [--d:2]">{sub}</p>}
    </header>
  );
}

/** Glass panel. With href it becomes a tappable tile that presses in. */
export function Card({ children, className = "", href }: { children: React.ReactNode; className?: string; href?: string }) {
  const cls = `hq-card block p-4 ${className}`;
  return href ? <Link href={href} className={`${cls} hq-tap`}>{children}</Link> : <div className={cls}>{children}</div>;
}

export const K = ({ children }: { children: React.ReactNode }) => <p className="text-[10.5px] font-bold tracking-[.14em] text-ink/50 uppercase">{children}</p>;

export function Section({ title, href, link, children }: { title: string; href?: string; link?: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-baseline justify-between px-1"><h2 className="display text-[1.35rem] tracking-wide">{title}</h2>{href && <Link href={href} className="text-sm font-bold text-accent">{link ?? "See all"} →</Link>}</div>
      {children}
    </section>
  );
}

/** Segmented control (To do / Shipped / All, stock filters). */
export function Segments({ items, label }: { items: { href: string; label: string; on: boolean }[]; label: string }) {
  return (
    <nav aria-label={label} className="hq-seg grid gap-1 p-1" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((i) => <Link key={i.href} href={i.href} aria-current={i.on ? "true" : undefined} className={`grid min-h-10 place-items-center rounded-[14px] text-sm font-bold transition ${i.on ? "" : "text-ink/60 active:bg-ink/10"}`}>{i.label}</Link>)}
    </nav>
  );
}

const PAL = [["#3ad1e0", "#0a63c4"], ["#ffb400", "#ff6b5e"], ["#3ee08f", "#05b1c5"], ["#5cb0ff", "#7c4dff"], ["#ff8fb1", "#ff6b5e"]];
/** Round initials badge with a colour picked from the name, so the same customer always gets the same colour. */
export function Avatar({ name, size = "size-11" }: { name: string; size?: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  const [a1, a2] = PAL[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % PAL.length]!;
  return <span aria-hidden className={`hq-avatar grid ${size} shrink-0 place-items-center rounded-full text-sm font-extrabold tracking-wide`} style={{ ["--a1" as string]: a1, ["--a2" as string]: a2 }}>{initials}</span>;
}
