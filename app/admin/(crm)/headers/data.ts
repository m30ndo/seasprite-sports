import "server-only";
import { supabaseAdmin } from "@/lib/supabase";
import { getT } from "@/lib/i18n/server";
import { STATIC_PAGES, brandKey } from "@/lib/page-headers";

export type HeaderPage = { key: string; name: string; group: "Brand pages" | "Other pages"; path: string; defaults: { eyebrow: string; heading: string; subtext: string } };

/** Every page with an editable header, with the standard wording it shows when the boxes are left empty. */
export async function headerPages(): Promise<HeaderPage[]> {
  const [{ data: brands }, t] = await Promise.all([supabaseAdmin().from("brands").select("slug, name, tagline").eq("active", true).order("sort"), getT()]);
  const std: Record<string, HeaderPage["defaults"]> = {
    about: { eyebrow: "About us", heading: "UK distributor and brand ambassador", subtext: "Seasprite are the official UK distributor for RRD, Ezzy, MK, AV Boards, Chinook, Atan and Lefeet Water Scooters." },
    "build-repair": { eyebrow: "Build & repair", heading: "Fix it, build it, ride it again", subtext: "Ding repair kits, sail tape, fin and mast boxes, footstrap inserts, vents and foil plates from Chinook, the parts board builders and repairers trust." },
    clearance: { eyebrow: t("clearance.eyebrow"), heading: t("clearance.title"), subtext: "" },
    search: { eyebrow: t("search.title"), heading: t("search.allProducts"), subtext: "" },
    trade: { eyebrow: t("trade.eyebrow"), heading: t("trade.pitchTitle"), subtext: "" },
  };
  return [
    ...(brands ?? []).map((b) => ({ key: brandKey(b.slug), name: b.name, group: "Brand pages" as const, path: `/brands/${b.slug}`, defaults: { eyebrow: b.tagline ?? "", heading: b.name, subtext: "" } })),
    ...STATIC_PAGES.map((p) => ({ ...p, group: "Other pages" as const, defaults: std[p.key] })),
  ];
}
