import "server-only";
import { supabaseAdmin } from "./supabase";

/**
 * Page header banners, editable in Admin > Page headers. Each page can have a photo and/or a video
 * behind its header, under a see-through colour wash (the Ezzy look), plus optional text.
 * Empty text falls back to the page's standard (translated) wording.
 */
export type Tint = "blue" | "dark" | "none";
export type PageHeader = {
  image_url: string; video_url: string;
  tint: Tint; strength: number; // 0–90, how strong the colour wash is, in %
  focus: "top" | "center" | "bottom"; // which part of the photo/video to keep in view
  eyebrow: string; heading: string; subtext: string;
  button_label: string; button_href: string;
};
export const PAGE_HEADER_DEFAULT: PageHeader = {
  image_url: "", video_url: "", tint: "blue", strength: 55, focus: "center",
  eyebrow: "", heading: "", subtext: "", button_label: "", button_href: "",
};

/** Pages that have an editable header, besides one per brand ("brand-<slug>"). */
export const STATIC_PAGES: { key: string; name: string; path: string }[] = [
  { key: "about", name: "About us", path: "/about" },
  { key: "build-repair", name: "Build & repair", path: "/build-repair" },
  { key: "clearance", name: "Clearance", path: "/clearance" },
  { key: "search", name: "Search / all products", path: "/search" },
  { key: "trade", name: "Trade portal (sign-in page)", path: "/trade" },
];
export const brandKey = (slug: string) => `brand-${slug}`;
export const pagePath = (key: string) => key.startsWith("brand-") ? `/brands/${key.slice(6)}` : STATIC_PAGES.find((p) => p.key === key)?.path ?? "/";

// Headers that were set in code before the editor existed; an admin save replaces them.
const BUILT_IN: Record<string, Partial<PageHeader>> = {
  "brand-ezzy": { image_url: "/brands/ezzy-hero.webp", focus: "center" },
  "brand-lefeet": { image_url: "/brands/lefeet/page/lefeet_header.webp", focus: "center" },
};

const SETTINGS_KEY = "page_headers";

export async function getAllPageHeaders(): Promise<Record<string, PageHeader>> {
  const { data } = await supabaseAdmin().from("settings").select("value").eq("key", SETTINGS_KEY).maybeSingle();
  const saved = (data?.value as Record<string, Partial<PageHeader>>) ?? {};
  const out: Record<string, PageHeader> = {};
  for (const k of new Set([...Object.keys(BUILT_IN), ...Object.keys(saved)])) out[k] = { ...PAGE_HEADER_DEFAULT, ...(saved[k] ?? BUILT_IN[k]) };
  return out;
}

export async function getPageHeader(key: string): Promise<PageHeader> {
  return (await getAllPageHeaders())[key] ?? { ...PAGE_HEADER_DEFAULT };
}

export async function savePageHeaderValue(key: string, value: PageHeader | null) {
  const sb = supabaseAdmin();
  const { data } = await sb.from("settings").select("value").eq("key", SETTINGS_KEY).maybeSingle();
  const all = { ...((data?.value as Record<string, PageHeader>) ?? {}) };
  if (value) all[key] = value; else delete all[key];
  await sb.from("settings").upsert({ key: SETTINGS_KEY, value: all });
}

export const hasMedia = (h: PageHeader) => !!(h.image_url || h.video_url);
/** True when the header has anything set: media or any of the text. */
export const isCustom = (h: PageHeader) => hasMedia(h) || !!(h.eyebrow || h.heading || h.subtext || h.button_label);
