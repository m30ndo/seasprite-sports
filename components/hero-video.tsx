"use client";
/**
 * Home hero background: the brand video, muted, looped and inline, under a gradient so the
 * text stays readable. Reduced motion or data-saver gets the still poster instead.
 */
import { useEffect, useRef, useState } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";

export function HeroVideo({ video, poster, overlay }: { video: string; poster: string; overlay: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setPlay(!!video && !reduce && !conn?.saveData);
  }, [video, reduce]);
  const o = Math.min(90, Math.max(0, overlay)) / 100;
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      <m.div style={{ y }} className="absolute inset-0 scale-110">
        {poster && !play && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster} alt="" className="h-full w-full object-cover" />
        )}
        {play && <video className="h-full w-full object-cover" src={video} poster={poster || undefined} autoPlay muted loop playsInline preload="auto" />}
        {!poster && !video && <div className="h-full w-full bg-[radial-gradient(120%_90%_at_70%_0%,#0a63c4_0%,#03203e_50%,#020c18_100%)]" />}
      </m.div>
      <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, rgba(2,12,24,${o + 0.25}) 0%, rgba(2,12,24,${o}) 45%, rgba(2,12,24,${o * 0.35}) 100%)` }} />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#020c18]/80 to-transparent" />
    </div>
  );
}
