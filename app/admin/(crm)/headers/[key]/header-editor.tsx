"use client";
import { useState } from "react";
import type { PageHeader } from "@/lib/page-headers";
import { BannerMedia } from "@/components/page-banner";
import { MediaField } from "../../homepage/media-field";

/** Form for one page's header, with a live preview of the photo/video, colour wash and text. */
export function HeaderEditor({ initial, defaults, action, viewHref }: {
  initial: PageHeader; defaults: { eyebrow: string; heading: string; subtext: string };
  action: (fd: FormData) => Promise<void>; viewHref: string;
}) {
  const [h, setH] = useState(initial);
  const set = <K extends keyof PageHeader>(k: K, v: PageHeader[K]) => setH((x) => ({ ...x, [k]: v }));
  const eyebrow = h.eyebrow || defaults.eyebrow, heading = h.heading || defaults.heading, subtext = h.subtext || defaults.subtext;
  return (
    <form action={action} className="space-y-6">
      <section className="card overflow-hidden p-0">
        <p className="border-b border-line px-5 py-3 text-xs font-semibold uppercase tracking-wider text-navy/70">Preview</p>
        <div className="relative isolate overflow-hidden bg-[#03203e] text-white">
          <BannerMedia h={h} />
          <div className="px-8 py-14 md:py-20">
            {eyebrow && <p className="eyebrow text-sun">{eyebrow}</p>}
            <p className="display mt-2 max-w-2xl text-4xl md:text-5xl">{heading || "Page title"}</p>
            {subtext && <p className="mt-4 max-w-xl whitespace-pre-line text-white/85">{subtext}</p>}
            {h.button_label && <span className="btn btn-sun mt-6">{h.button_label} →</span>}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-5 p-6">
          <h2 className="font-bold">Background</h2>
          <MediaField name="image_url" kind="banner" label="Photo" initial={initial.image_url} accept="image/*" onChange={(v) => set("image_url", v)}
            hint="Landscape, at least 2000 px wide. JPG or WebP. With a video too, this shows while it loads." />
          <MediaField name="video_url" kind="banner" video label="Video (optional)" initial={initial.video_url} accept="video/mp4,video/webm" onChange={(v) => set("video_url", v)}
            hint="MP4, landscape, ideally under 15 MB. Plays muted and on a loop." />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="tint">See-through colour</label>
              <select id="tint" name="tint" value={h.tint} onChange={(e) => set("tint", e.target.value as PageHeader["tint"])} className="input">
                <option value="blue">Ocean blue (like Ezzy)</option>
                <option value="dark">Dark navy</option>
                <option value="none">None, just a fade behind the text</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="focus">Keep in view</label>
              <select id="focus" name="focus" value={h.focus} onChange={(e) => set("focus", e.target.value as PageHeader["focus"])} className="input">
                <option value="top">Top of the picture</option>
                <option value="center">Middle</option>
                <option value="bottom">Bottom of the picture</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="strength">Colour strength: {h.strength}%</label>
            <input id="strength" name="strength" type="range" min={0} max={90} step={5} value={h.strength} onChange={(e) => set("strength", Number(e.target.value))} className="w-full accent-[#004f9f]" />
            <p className="mt-1 text-xs text-navy/70">Ezzy uses 55%. Higher makes the text easier to read over a busy picture.</p>
          </div>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="font-bold">Text</h2>
          <p className="text-sm text-navy/70">Leave a box empty to keep the page&apos;s standard wording (shown greyed out), which is translated into every language. Text you type here shows in every language as written.</p>
          <div><label className="label" htmlFor="eyebrow">Small line above the title</label><input id="eyebrow" name="eyebrow" value={h.eyebrow} onChange={(e) => set("eyebrow", e.target.value)} placeholder={defaults.eyebrow} className="input" /></div>
          <div><label className="label" htmlFor="heading">Title</label><input id="heading" name="heading" value={h.heading} onChange={(e) => set("heading", e.target.value)} placeholder={defaults.heading} className="input" /></div>
          <div><label className="label" htmlFor="subtext">Text under the title</label><textarea id="subtext" name="subtext" rows={3} value={h.subtext} onChange={(e) => set("subtext", e.target.value)} placeholder={defaults.subtext} className="input" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="button_label">Button (optional)</label><input id="button_label" name="button_label" value={h.button_label} onChange={(e) => set("button_label", e.target.value)} placeholder="e.g. Shop sails" className="input" /></div>
            <div><label className="label" htmlFor="button_href">Button link</label><input id="button_href" name="button_href" value={h.button_href} onChange={(e) => set("button_href", e.target.value)} placeholder="/brands/ezzy?c=sails" className="input" /></div>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button className="btn btn-primary">Save header</button>
            <button name="reset" value="1" className="btn btn-ghost" formNoValidate>Back to standard</button>
            <a href={viewHref} target="_blank" className="text-sm font-semibold text-ocean">View the page ↗</a>
          </div>
        </section>
      </div>
    </form>
  );
}
