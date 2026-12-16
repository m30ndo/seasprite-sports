"use client";
import { useState } from "react";

// Main product photo with clickable thumbnails underneath when there is more than one photo.
export function Gallery({ images, alt, badge, photoLabel }: { images: string[]; alt: string; badge?: React.ReactNode; photoLabel: string }) {
  const [i, setI] = useState(0);
  return (
    <div className="sticky top-24">
      <div className="relative aspect-square overflow-hidden rounded-[28px] border border-line bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={images[i]} src={images[i]} alt={alt} className="h-full w-full object-contain p-6 animate-[fade-in_.25s_ease]" />
        {badge}
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1" role="tablist" aria-label={`${alt} photos`}>
          {images.map((src, n) => (
            <button key={src} type="button" role="tab" aria-selected={n === i} aria-label={photoLabel.replace("{n}", String(n + 1))} onClick={() => setI(n)}
              className={`size-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-white transition ${n === i ? "border-ocean" : "border-line opacity-70 hover:opacity-100"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-contain p-1.5" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
