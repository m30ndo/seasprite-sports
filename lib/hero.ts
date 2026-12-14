import { supabaseAdmin } from "./supabase";

/** Home page hero, editable in Admin > Home page. Empty text falls back to the translated defaults. */
export type Hero = {
  video_url: string; poster_url: string;
  heading: string; subtext: string;
  cta1_label: string; cta1_href: string; cta2_label: string; cta2_href: string;
  overlay: number; // 0–90, darkness of the overlay in %
};
export const HERO_DEFAULT: Hero = { video_url: "", poster_url: "", heading: "", subtext: "", cta1_label: "", cta1_href: "/brands/ezzy", cta2_label: "", cta2_href: "/trade", overlay: 55 };

export async function getHero(): Promise<Hero> {
  const { data } = await supabaseAdmin().from("settings").select("value").eq("key", "hero").maybeSingle();
  return { ...HERO_DEFAULT, ...((data?.value as Partial<Hero>) ?? {}) };
}
