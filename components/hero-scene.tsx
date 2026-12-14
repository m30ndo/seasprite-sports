"use client";
/**
 * The home hero's backdrop: a big drawn windsurf rig riding a swell, with wind lines
 * streaming past and three wave layers that drift at different speeds as you scroll.
 * Decorative only (aria-hidden). Parallax and loops stop for reduced motion.
 */
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

const WAVE = "M0 60 C 160 20 320 100 480 60 S 800 20 960 60 S 1280 100 1440 60 S 1760 20 1920 60 S 2240 100 2400 60 S 2720 20 2880 60 V200 H0Z";

export function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const rigY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 160]);
  const back = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60]);
  const front = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -40]);
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* glow */}
      <div className="absolute right-[-10%] top-[-20%] size-[70vw] max-w-[1100px] rounded-full bg-[radial-gradient(circle,rgba(0,110,220,.55)_0%,rgba(0,79,159,.15)_40%,transparent_70%)]" />
      <div className="absolute bottom-[-30%] left-[-10%] size-[60vw] rounded-full bg-[radial-gradient(circle,rgba(58,209,255,.18)_0%,transparent_60%)]" />

      {/* wind lines */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="none">
        {[120, 210, 300, 380, 470, 560, 640].map((y, i) => (
          <path key={y} className="wind-line" style={{ ["--d" as string]: `${2.6 + (i % 3) * 0.9}s`, ["--delay" as string]: `${i * 0.37}s` }}
            d={`M1500 ${y} C 1100 ${y - 30} 700 ${y + 40} -60 ${y - 10}`} fill="none" stroke="rgba(127,226,255,.35)" strokeWidth={i % 2 ? 1 : 1.6} strokeLinecap="round" />
        ))}
      </svg>

      {/* the rig */}
      <m.div style={{ y: rigY }} className="absolute bottom-[16%] right-[4%] hidden h-[78%] lg:block">
        <svg viewBox="0 0 300 420" className="bob h-full w-auto drop-shadow-[0_0_40px_rgba(58,209,255,.35)]">
          <defs>
            <linearGradient id="sail" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#3ad1ff" stopOpacity=".55" />
              <stop offset=".6" stopColor="#0a63c4" stopOpacity=".35" />
              <stop offset="1" stopColor="#ffb400" stopOpacity=".35" />
            </linearGradient>
          </defs>
          <path d="M118 14 C 200 70 250 190 236 360 L 120 372 Z" fill="url(#sail)" stroke="#7fe2ff" strokeWidth="2.2" />
          <path d="M118 10 L 122 380" stroke="#e8f1ff" strokeWidth="5" strokeLinecap="round" />
          {[90, 150, 210, 270, 320].map((y, i) => <path key={y} d={`M121 ${y} C 160 ${y + 4} 200 ${y + 12} ${232 - i * 1} ${y + 22}`} stroke="#7fe2ff" strokeOpacity=".7" strokeWidth="1.6" fill="none" />)}
          <path d="M120 240 C 150 232 190 238 214 252" stroke="#ffb400" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M40 392 C 110 380 220 380 290 392 C 220 404 110 404 40 392 Z" fill="#e8f1ff" fillOpacity=".9" />
        </svg>
      </m.div>

      {/* swell */}
      <m.svg style={{ y: back }} className="wave-layer absolute bottom-10 left-0 h-40 w-[200%] [--d:46s]" viewBox="0 0 2880 200" preserveAspectRatio="none"><path d={WAVE} fill="rgba(58,209,255,.07)" /></m.svg>
      <m.svg style={{ y: front }} className="wave-layer absolute bottom-0 left-0 h-32 w-[200%] [--d:30s]" viewBox="0 0 2880 200" preserveAspectRatio="none"><path d={WAVE} fill="rgba(10,99,196,.25)" /></m.svg>
      <svg className="wave-layer absolute -bottom-2 left-0 h-20 w-[200%] [--d:60s]" viewBox="0 0 2880 200" preserveAspectRatio="none"><path d={WAVE} fill="#020c18" /></svg>
    </div>
  );
}
