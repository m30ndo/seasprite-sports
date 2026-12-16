import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PageHeader } from "@/lib/page-headers";
import { BannerVideo } from "./banner-video";

const FOCUS = { top: "object-[center_20%]", center: "object-[center_40%]", bottom: "object-[center_80%]" } as const;

/**
 * The photo/video behind a page header, under a see-through colour wash (the Ezzy look):
 * ocean blue multiplied over the picture, then a navy fade from the left so the text stays readable.
 * Renders nothing when the header has no media. Place inside a `relative isolate overflow-hidden` section.
 */
export function BannerMedia({ h }: { h: PageHeader }) {
  if (!h.image_url && !h.video_url) return null;
  const s = Math.min(90, Math.max(0, h.strength)) / 100;
  const cls = `absolute inset-0 -z-20 h-full w-full object-cover ${FOCUS[h.focus] ?? FOCUS.center}`;
  return (
    <>
      {h.video_url ? <BannerVideo src={h.video_url} poster={h.image_url} className={cls} />
        // eslint-disable-next-line @next/next/no-img-element
        : <img src={h.image_url} alt="" className={`${cls} kenburns`} />}
      {h.tint !== "none" && (
        <div className="absolute inset-0 -z-10 mix-blend-multiply" style={{ backgroundColor: h.tint === "dark" ? `rgba(2,12,24,${s})` : `rgba(0,79,159,${s})` }} aria-hidden />
      )}
      <div className="absolute inset-0 -z-10" style={{ background: `linear-gradient(90deg, rgba(3,32,62,${Math.min(0.95, s + 0.3)}) 0%, rgba(3,32,62,${s * 0.82}) 50%, rgba(3,32,62,0) 100%)` }} aria-hidden />
    </>
  );
}

/** Text from the editor wins; empty boxes fall back to the page's standard wording. */
export function bannerText(h: PageHeader, d: { eyebrow?: string; heading?: string; subtext?: string }) {
  return { eyebrow: h.eyebrow || d.eyebrow || "", heading: h.heading || d.heading || "", subtext: h.subtext || d.subtext || "" };
}

export function BannerButton({ h, className = "mt-8" }: { h: PageHeader; className?: string }) {
  if (!h.button_label || !h.button_href) return null;
  const ext = /^https?:\/\//.test(h.button_href);
  return (
    <Link href={h.button_href} {...(ext ? { target: "_blank", rel: "noopener" } : {})} className={`btn btn-sun ${className}`}>
      {h.button_label}<ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}

/** A full dark page header with optional media, for pages that don't need their own layout. */
export function PageBanner({ h, eyebrow, heading, subtext, icon, children }: {
  h: PageHeader; eyebrow?: string; heading: string; subtext?: string; icon?: React.ReactNode; children?: React.ReactNode;
}) {
  const media = !!(h.image_url || h.video_url);
  const t = bannerText(h, { eyebrow, heading, subtext });
  return (
    <section data-theme="dark" className="relative isolate overflow-hidden bg-[#03203e] text-white">
      <BannerMedia h={h} />
      <div className={`mx-auto max-w-7xl px-5 ${media ? "py-24 md:py-32" : "py-14 md:py-20"}`}>
        {t.eyebrow && <p className="hero-rise eyebrow inline-flex items-center gap-2 text-surf">{icon}{t.eyebrow}</p>}
        <h1 style={{ ["--i" as string]: 1 }} className="hero-rise display mt-3 max-w-3xl text-5xl [text-wrap:balance] md:text-6xl">{t.heading}</h1>
        {t.subtext && <p style={{ ["--i" as string]: 2 }} className="hero-rise mt-5 max-w-2xl whitespace-pre-line text-white/85">{t.subtext}</p>}
        <BannerButton h={h} />
        {children}
      </div>
    </section>
  );
}
