import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const maxDuration = 60;

/**
 * One-off importer (Vercel Cron), approved by Jez on 14 Dec 2026: copies product and
 * collection images from the old Shopify store (seaspritesports.com) into Supabase Storage
 * and sets products.image_url / brands.hero_url. Only fills what is empty, a batch per run,
 * so it finishes over a few runs. Remove the cron entry once done.
 */
const SHOP = "https://seaspritesports.com";
const BUCKET = "product-images";
const BATCH = 25;
/** Logo files on the old site that do not name their brand. */
const LOGO_HINTS: Record<string, string[]> = { ezzy: ["eagle_4-18-16"] };
/** Products whose names differ on the old site: our slug -> [old handle, preferred image file]. */
const PRODUCT_HINTS: Record<string, [string, string]> = {
  "mk-wave-cpw-mkii": ["mk-wave-140-190-slim-grip", "cpw_1"],
  "mk-freewave-cpx-mkii": ["mk-freewave-150-210-pro-x", "IMG_8114"],
  "mk-freeride-cpx-mkii": ["mk-wave-160-220", "cpw_1"],
  "mk-freeride-cps-mkii": ["mk-wave-175-225", "cpsl_4"],
  "mk-slalom-cpsl-mkii": ["mk-wave-190-250", "cpsl_1"],
  // Chinook build & repair parts (16 Dec)
  "chinook-10-fin-box": ["chinook-8-us-fin-box", "300TeninFinBox"],
  "chinook-10-mast-box": ["chinook-8-mast-track", "301-10_Inch_Mastbox"],
  "chinook-10-vented-mast-box-with-screw": ["chinook-8-mast-track", "299-10infinbox"],
  "chinook-8-mast-box": ["chinook-8-mast-track", "304-8_Inch_Mastbox"],
  "chinook-8-vented-mast-box-with-screw": ["chinook-8-mast-track", "302-8inventedbox"],
  "chinook-16-foil-track-single": ["chinook-foil-box", "331_-_Foil_Box"],
  "chinook-5-8-retrofit-vent-with-slot-screw": ["5-8-retro-fit-vent-w-slot", "309-5-8"],
  "chinook-alu-vent-slot-screw-with-o-ring": ["chinook-vent-screws", "319-VentScrew"],
  "chinook-slot-box": ["standard-slot-box-w-hardware", "ScreenShot2020-04-07at12.55.50"],
  "chinook-re-dek-8fl-oz": ["chinook-board-repair-items", "CM040"],
  "chinook-sail-repair-tape-clear-2-5in-x-120ft": ["chinook-sail-repair-tape-x-ply", "Screenshot_2026-08-26"],
};
const TRIED = "none"; // image_url marker for products with no match

type SProduct = { title: string; handle: string; vendor: string; images: { src: string }[] };
type SCollection = { title: string; handle: string; image: { src: string } | null };

const STOP = new Set(["the", "and", "with", "for", "of", "a", "in"]);
const tokens = (s: string) =>
  new Set(s.toLowerCase().replace(/&/g, " and ").replace(/["'’]/g, "").replace(/\bmk ?ii\b/g, "mk2").replace(/\bmk ?iii\b/g, "mk3")
    .replace(/\(?20\d\d(\/\d\d)?\)?/g, " ").replace(/[^a-z0-9.]+/g, " ").split(" ").filter((w) => w && !STOP.has(w)));
function score(a: Set<string>, b: Set<string>) {
  let same = 0;
  a.forEach((w) => { if (b.has(w)) same++; });
  return (same / Math.max(1, Math.min(a.size, b.size))) * 0.6 + (same / Math.max(1, new Set([...a, ...b]).size)) * 0.4;
}

async function shopify<T>(path: string, key: string): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`${SHOP}${path}?limit=250&page=${page}`, { headers: { accept: "application/json" }, cache: "no-store" });
    if (!r.ok) break;
    const rows = ((await r.json()) as Record<string, T[]>)[key] ?? [];
    out.push(...rows);
    if (rows.length < 250) break;
  }
  return out;
}

async function copy(sb: ReturnType<typeof supabaseAdmin>, src: string, path: string) {
  const r = await fetch(src.startsWith("//") ? `https:${src}` : src, { cache: "no-store" });
  if (!r.ok) throw new Error(`fetch ${r.status}`);
  const type = r.headers.get("content-type") ?? "image/jpeg";
  const ext = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
  const file = `${path}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(file, await r.arrayBuffer(), { contentType: type, upsert: true });
  if (error) throw error;
  return sb.storage.from(BUCKET).getPublicUrl(file).data.publicUrl;
}


/** Copies the background video (and its poster) from the old home page into the hero settings, once. */
async function importHeroVideo(sb: ReturnType<typeof supabaseAdmin>) {
  const { data } = await sb.from("settings").select("value").eq("key", "hero").maybeSingle();
  const hero = (data?.value ?? {}) as Record<string, unknown>;
  if (hero.video_url || hero.import_tried) return null;
  const html = await (await fetch(`${SHOP}/`, { cache: "no-store" })).text();
  const abs = (u: string) => (u.startsWith("//") ? `https:${u}` : u.startsWith("/") ? `${SHOP}${u}` : u).replace(/&amp;/g, "&");
  const mp4s = [...html.matchAll(/(?:https?:)?\/\/[^"'\s)]+?\.mp4[^"'\s)]*/g)].map((m) => abs(m[0]));
  const posters = [...html.matchAll(/poster="([^"]+)"/g)].map((m) => abs(m[1]));
  const embeds = [...html.matchAll(/(?:youtube\.com\/embed|player\.vimeo\.com\/video)\/[\w-]+/g)].map((m) => m[0]);
  const pick = mp4s.find((u) => /720p/i.test(u)) ?? mp4s.find((u) => /1080p/i.test(u)) ?? mp4s[0];
  const note = { import_tried: new Date().toISOString(), import_found: { mp4s: mp4s.slice(0, 6), posters: posters.slice(0, 3), embeds: embeds.slice(0, 3) } };
  if (!pick) {
    await sb.from("settings").upsert({ key: "hero", value: { ...hero, ...note } });
    return "no mp4 on the home page";
  }
  const { data: buckets } = await sb.storage.listBuckets();
  if (!buckets?.some((b) => b.name === "site-media")) await sb.storage.createBucket("site-media", { public: true });
  const up = async (src: string, path: string) => {
    const r = await fetch(src, { cache: "no-store" });
    if (!r.ok) throw new Error(`fetch ${r.status}`);
    const type = r.headers.get("content-type") ?? "application/octet-stream";
    const { error } = await sb.storage.from("site-media").upload(path, await r.arrayBuffer(), { contentType: type, upsert: true });
    if (error) throw error;
    return sb.storage.from("site-media").getPublicUrl(path).data.publicUrl;
  };
  const video_url = await up(pick, "hero/video-imported.mp4");
  const poster_url = posters[0] ? await up(posters[0], "hero/poster-imported.jpg").catch(() => "") : "";
  await sb.from("settings").upsert({ key: "hero", value: { ...hero, ...note, video_url, poster_url: (hero.poster_url as string) || poster_url } });
  return "video imported";
}

/** Finds each brand's logo on the old home page (img src/alt naming the brand) and copies it, once per brand. */
async function importLogos(sb: ReturnType<typeof supabaseAdmin>, brands: { id: string; slug: string; name: string; logo_url: string | null }[]) {
  const todo = brands.filter((b) => !b.logo_url);
  if (!todo.length) return 0;
  const html = await (await fetch(`${SHOP}/`, { cache: "no-store" })).text();
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => {
    const tag = m[0];
    const src = (tag.match(/\bsrc="([^"]+)"/i)?.[1] ?? tag.match(/\bdata-src="([^"]+)"/i)?.[1] ?? "").replace(/&amp;/g, "&");
    const alt = tag.match(/\balt="([^"]*)"/i)?.[1] ?? "";
    return { src: src.startsWith("//") ? `https:${src}` : src, key: `${alt} ${src.split("?")[0].split("/").pop()}`.toLowerCase() };
  }).filter((i) => i.src.startsWith("http"));
  const seen: Record<string, string> = {};
  let n = 0;
  for (const b of todo) {
    const words = [b.slug.replace(/-/g, ""), b.slug, b.name.toLowerCase(), b.name.toLowerCase().replace(/\s+/g, ""), ...(LOGO_HINTS[b.slug] ?? [])];
    const hit = imgs.find((i) => words.some((w) => i.key.includes(w)) && /logo/.test(i.key)) ?? imgs.find((i) => words.some((w) => i.key.replace(/[\s_-]/g, "").includes(w.replace(/[\s_-]/g, ""))));
    if (!hit) continue;
    seen[b.slug] = hit.src;
    try {
      const r = await fetch(hit.src.replace(/([?&])width=\d+/, "$1width=600"), { cache: "no-store" });
      if (!r.ok) continue;
      const type = r.headers.get("content-type") ?? "image/png";
      const ext = type.includes("svg") ? "svg" : type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
      const path = `brands/${b.slug}-logo.${ext}`;
      const { error } = await sb.storage.from(BUCKET).upload(path, await r.arrayBuffer(), { contentType: type, upsert: true });
      if (error) continue;
      await sb.from("brands").update({ logo_url: sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl }).eq("id", b.id);
      n++;
    } catch { /* try next run */ }
  }
  await sb.from("settings").upsert({ key: "logo_import", value: { at: new Date().toISOString(), matched: seen, candidates: imgs.slice(0, 60).map((i) => i.key) } });
  return n;
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const sb = supabaseAdmin();
  const { data: buckets } = await sb.storage.listBuckets();
  if (!buckets?.some((b) => b.name === BUCKET)) await sb.storage.createBucket(BUCKET, { public: true });

  const [{ data: brands }, { data: products }] = await Promise.all([
    sb.from("brands").select("id, slug, name, hero_url, logo_url"),
    sb.from("products").select("id, slug, name, brand_id").is("image_url", null).order("sort"),
  ]);
  const heroVideo = await importHeroVideo(sb).catch((e) => `hero video failed: ${(e as Error).message}`);
  const logos = await importLogos(sb, brands ?? []).catch(() => 0);
  const report = { heroVideo, logos, products: 0, brands: 0, unmatched: [] as string[], failed: [] as string[], remaining: 0 };

  const shop = (await shopify<SProduct>("/products.json", "products")).filter((s) => s.images?.length);
  const brandName = new Map((brands ?? []).map((b) => [b.id, b.name.toLowerCase()]));
  const pool = shop.map((s) => ({ s, t: tokens(s.title) }));

  const todo = (products ?? []).slice(0, BATCH);
  for (const p of todo) {
    const want = tokens(p.name);
    const brand = brandName.get(p.brand_id) ?? "";
    let best: { s: SProduct; v: number } | null = null;
    const hint = PRODUCT_HINTS[p.slug];
    const hinted = hint && shop.find((s) => s.handle === hint[0]);
    const exact = hinted || shop.find((s) => s.handle === p.slug);
    if (hinted) {
      const i = hinted.images.findIndex((im) => im.src.includes(`/${hint[1]}`));
      if (i > 0) hinted.images.unshift(...hinted.images.splice(i, 1));
    }
    if (exact) best = { s: exact, v: 1 };
    else for (const c of pool) {
      // same brand only: by vendor, or the brand's name in the Shopify title / handle
      const sameBrand = c.s.vendor.toLowerCase() === brand || c.t.has(brand.split(" ")[0]) || c.s.handle.startsWith(brand.split(" ")[0]);
      if (!sameBrand) continue;
      const t = new Set([...c.t, ...tokens(c.s.handle.replace(/-/g, " "))]);
      const v = Math.max(score(want, c.t), score(want, t) - 0.03);
      if (!best || v > best.v) best = { s: c.s, v };
    }
    if (!best || best.v < 0.62) {
      report.unmatched.push(p.name);
      await sb.from("products").update({ image_url: TRIED }).eq("id", p.id);
      continue;
    }
    try {
      const url = await copy(sb, best.s.images[0].src, `products/${p.slug}`);
      await Promise.all(best.s.images.slice(1, 5).map((im, i) => copy(sb, im.src, `products/${p.slug}-${i + 2}`).catch(() => null)));
      await sb.from("products").update({ image_url: url }).eq("id", p.id);
      report.products++;
    } catch (e) {
      report.failed.push(`${p.name}: ${(e as Error).message}`);
    }
  }
  report.remaining = Math.max(0, (products?.length ?? 0) - todo.length);

  if (!report.remaining) {
    const cols = await shopify<SCollection>("/collections.json", "collections");
    for (const b of (brands ?? []).filter((b) => !b.hero_url)) {
      const c = cols.find((c) => c.image && (c.handle === b.slug || c.title.toLowerCase() === b.name.toLowerCase()));
      if (!c?.image) continue;
      try {
        await sb.from("brands").update({ hero_url: await copy(sb, c.image.src, `brands/${b.slug}`) }).eq("id", b.id);
        report.brands++;
      } catch (e) {
        report.failed.push(`${b.name}: ${(e as Error).message}`);
      }
    }
  }
  return NextResponse.json(report);
}
