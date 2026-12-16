"use client";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

/** Header background video: muted, looped, inline. Reduced motion or data-saver shows the still photo instead. */
export function BannerVideo({ src, poster, className }: { src: string; poster: string; className: string }) {
  const reduce = useReducedMotion();
  const [play, setPlay] = useState(false);
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setPlay(!reduce && !conn?.saveData);
  }, [reduce]);
  if (play) return <video className={className} src={src} poster={poster || undefined} autoPlay muted loop playsInline preload="auto" aria-hidden />;
  // eslint-disable-next-line @next/next/no-img-element
  if (poster) return <img src={poster} alt="" className={className} />;
  return <video className={className} src={`${src}#t=0.1`} muted playsInline preload="metadata" aria-hidden />;
}
