"use client";
/** Small animated pieces for the HQ app. All of them respect the device's reduced-motion setting. */
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

const fmt = (pence: number, dp: number) => "£" + (pence / 100).toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp });

/**
 * A number that rolls up from zero the first time it's on screen.
 * The real value is in the server HTML, so nothing is ever blank or wrong before JavaScript loads.
 */
export function Count({ value, money = false, dp = 0, suffix = "", className }: { value: number; money?: boolean; dp?: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();
  const [v, setV] = useState(value);
  useEffect(() => {
    if (!seen || reduce || !value) { setV(value); return; }
    const t0 = performance.now(), dur = 1100;
    let raf = requestAnimationFrame(function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      setV(value * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [seen, reduce, value]);
  const shown = money ? fmt(Math.round(v), dp) : Math.round(v).toLocaleString("en-GB");
  return <span ref={ref} className={`tnum ${className ?? ""}`}>{shown}{suffix}</span>;
}
