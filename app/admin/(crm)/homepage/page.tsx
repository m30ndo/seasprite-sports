import { AdminTitle } from "@/components/admin-ui";
import { Clapperboard } from "lucide-react";
import { saveHero } from "@/app/admin/actions";
import { getHero } from "@/lib/hero";
import { MediaField } from "./media-field";

export default async function HomepageAdmin() {
  const h = await getHero();
  return (
    <>
      <AdminTitle icon={<Clapperboard className="size-6" aria-hidden />} title="Home page" sub="Website" />
      <form action={saveHero} className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-5 p-6">
          <h2 className="font-bold">Hero background</h2>
          <MediaField name="video_url" kind="video" label="Background video" initial={h.video_url} accept="video/mp4,video/webm" hint="MP4, landscape, ideally under 15 MB. Plays muted and on a loop." />
          <MediaField name="poster_url" kind="poster" label="Still image" initial={h.poster_url} accept="image/*" hint="Shown while the video loads, and instead of it for visitors who turn motion off." />
          <div>
            <label className="label" htmlFor="overlay">Darken the background (%)</label>
            <input id="overlay" name="overlay" type="number" min={0} max={90} defaultValue={h.overlay} className="input w-28" />
            <p className="mt-1 text-xs text-navy/70">Higher keeps the text easier to read over a busy video.</p>
          </div>
        </section>
        <section className="card space-y-4 p-6">
          <h2 className="font-bold">Hero text</h2>
          <p className="text-sm text-navy/70">Leave a box empty to use the standard wording, which is translated into every language. Text you type here shows in every language as written.</p>
          <div><label className="label" htmlFor="heading">Heading</label><input id="heading" name="heading" defaultValue={h.heading} className="input" placeholder="Kit that's built for the stoke." /></div>
          <div><label className="label" htmlFor="subtext">Text under the heading</label><textarea id="subtext" name="subtext" rows={3} defaultValue={h.subtext} className="input" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="cta1_label" value={h.cta1_label} /><input type="hidden" name="cta1_href" value={h.cta1_href} />
            <div><label className="label" htmlFor="cta2_label">Button</label><input id="cta2_label" name="cta2_label" defaultValue={h.cta2_label} className="input" placeholder="Trade portal" /></div>
            <div><label className="label" htmlFor="cta2_href">Button link</label><input id="cta2_href" name="cta2_href" defaultValue={h.cta2_href} className="input" /></div>
          </div>
          <div className="flex items-center gap-3 pt-2"><button className="btn btn-primary">Save home page</button><a href="/" target="_blank" className="text-sm font-semibold text-ocean">View the site ↗</a></div>
        </section>
      </form>
    </>
  );
}
