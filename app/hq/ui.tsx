import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Navy curved header used at the top of every HQ screen. */
export function HqHeader({ title, sub, back, children }: { title: string; sub?: React.ReactNode; back?: string; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden rounded-b-[28px] bg-[linear-gradient(160deg,#03203e,#0e1b4d_55%,#004f9f)] px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-14 text-white">
      <span className="pointer-events-none absolute -top-10 -right-16 size-56 rounded-full border-[34px] border-white/5" aria-hidden />
      <div className="relative flex items-center justify-between">
        {back
          ? <Link href={back} className="-ml-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-white/80"><ArrowLeft className="size-4" aria-hidden />Back</Link>
          : <span className="flex items-center gap-2 text-sm font-bold tracking-[.14em] uppercase">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/seasprite-logo-white.svg" alt="Seasprite" className="h-3.5 w-auto" /><span className="rounded bg-sun px-1 text-[10px] text-navy">HQ</span></span>}
        {children}
      </div>
      <h1 className="display relative mt-5 text-[2.1rem] leading-none">{title}</h1>
      {sub && <p className="relative mt-1.5 text-sm text-white/72">{sub}</p>}
    </header>
  );
}

export function Card({ children, className = "", href }: { children: React.ReactNode; className?: string; href?: string }) {
  const cls = `block rounded-[20px] bg-white p-4 shadow-[0_1px_2px_rgba(14,27,77,.05),0_8px_24px_-8px_rgba(14,27,77,.08)] ${className}`;
  return href ? <Link href={href} className={`${cls} transition active:scale-[.98]`}>{children}</Link> : <div className={cls}>{children}</div>;
}

export const K = ({ children }: { children: React.ReactNode }) => <p className="text-[11px] font-semibold tracking-[.08em] text-navy/70 uppercase">{children}</p>;

export function Section({ title, href, link, children }: { title: string; href?: string; link?: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <div className="mb-2.5 flex items-baseline justify-between px-1"><h2 className="font-bold">{title}</h2>{href && <Link href={href} className="text-sm font-semibold text-ocean">{link ?? "See all"}</Link>}</div>
      {children}
    </section>
  );
}
