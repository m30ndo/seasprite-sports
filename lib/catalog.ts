import "server-only";
import { supabaseAdmin } from "./supabase";
import { retailBuyable, stockStatus, type StockFields } from "./stock";

export type Brand = { id: string; slug: string; name: string; tagline: string | null; description: string | null; logo_url: string | null; hero_url: string | null; sort: number; active: boolean };
export type Category = { id: string; brand_id: string; slug: string; name: string; sort: number };
export type Variant = StockFields & {
  id: string; product_id: string; sku: string; title: string; options: Record<string, string>;
  rrp_pence: number | null; was_pence?: number | null; trade_pence: number | null; dealer_pence: number | null; active: boolean; sort: number; updated_at: string;
};
export type Product = {
  id: string; brand_id: string; category_id: string | null; slug: string; name: string; description: string | null;
  image_url: string | null; images?: string[] | null; option_names: string[]; status: string; show_retail: boolean; show_trade: boolean;
  special_order: boolean; clearance: boolean; trade_min_qty: number; trade_notes: string | null; sort: number; updated_at: string;
};
export type ProductWithVariants = Product & { variants: Variant[]; brand?: Brand; category?: Category | null };

/** Columns that are safe to show the public: no trade or dealer prices. */
/** Public storefront rule (Jez, 14 Dec): show only sizes/colours a shop customer can buy now:
 *  in stock, low stock or special order. Out of stock, due in and "call to check" lines are hidden. */
export const shownOnShop = (v: Parameters<typeof stockStatus>[0] & { active?: boolean }) => v.active !== false && retailBuyable(stockStatus(v));
/** Keep only the visible variants; drop products left with none. */
function forShop<T extends { variants: Parameters<typeof shownOnShop>[0][] }>(list: T[]): T[] {
  return list.map((p) => ({ ...p, variants: p.variants.filter(shownOnShop) })).filter((p) => p.variants.length > 0);
}
const STOCK_COLS = "active, track_stock, availability, stock_on_hand, stock_due, due_note, due_date";

const PUBLIC_VARIANT = "id, product_id, sku, title, options, rrp_pence, was_pence, track_stock, availability, stock_on_hand, stock_due, due_note, due_date, active, sort, updated_at";

export async function getBrands() {
  const { data, error } = await supabaseAdmin().from("brands").select("*").eq("active", true).order("sort");
  if (error) throw error;
  return data as Brand[];
}

export async function getBrandsWithCounts() {
  const sb = supabaseAdmin();
  const [{ data: brands }, { data: products }] = await Promise.all([
    sb.from("brands").select("*").eq("active", true).order("sort"),
    sb.from("products").select(`brand_id, variants(${STOCK_COLS})`).eq("status", "active").eq("show_retail", true),
  ]);
  const counts = new Map<string, number>();
  forShop((products ?? []) as unknown as { brand_id: string; variants: Variant[] }[]).forEach((p) => counts.set(p.brand_id, (counts.get(p.brand_id) ?? 0) + 1));
  return (brands as Brand[]).map((b) => ({ ...b, productCount: counts.get(b.id) ?? 0 }));
}

export async function getBrandPage(slug: string) {
  const sb = supabaseAdmin();
  const { data: brand } = await sb.from("brands").select("*").eq("slug", slug).eq("active", true).maybeSingle();
  if (!brand) return null;
  const [{ data: categories }, { data: products }] = await Promise.all([
    sb.from("categories").select("*").eq("brand_id", brand.id).order("sort"),
    sb.from("products").select(`*, variants(${PUBLIC_VARIANT})`).eq("brand_id", brand.id).eq("status", "active").eq("show_retail", true).order("sort"),
  ]);
  const cats = (categories ?? []) as Category[];
  const list = forShop((products ?? []) as ProductWithVariants[]).map((p) => ({ ...p, brand: brand as Brand, category: cats.find((c) => c.id === p.category_id) ?? null }));
  return { brand: brand as Brand, categories: cats, products: list };
}

export async function getProduct(slug: string) {
  const { data } = await supabaseAdmin()
    .from("products")
    .select(`*, brand:brands(*), category:categories(*), variants(${PUBLIC_VARIANT})`)
    .eq("slug", slug).eq("status", "active").eq("show_retail", true).maybeSingle();
  if (!data) return null;
  const p = data as ProductWithVariants;
  p.variants = p.variants.filter(shownOnShop).sort((a, b) => a.sort - b.sort);
  return p.variants.length ? p : null;
}

export async function searchProducts(q: string, opts: { clearance?: boolean } = {}) {
  let query = supabaseAdmin().from("products").select(`*, brand:brands(*), category:categories(*), variants(${PUBLIC_VARIANT})`)
    .eq("status", "active").eq("show_retail", true).order("sort").limit(250);
  if (q) query = query.ilike("name", `%${q.replace(/[%_]/g, "")}%`);
  if (opts.clearance) query = query.eq("clearance", true);
  const { data } = await query;
  return forShop((data ?? []) as ProductWithVariants[]);
}

/** Build & repair collection (old site /collections/build-repair): Chinook board-building and repair
 *  categories plus the PowerPlates and Pro-1 boom head. */
const BUILD_REPAIR_EXTRA = ["chinook-powerplate-foil-plate-power-box", "chinook-powerplate-foil-plate-tuttle-box",
  "chinook-powerplate-foil-plate-deep-tuttle-box", "chinook-pro-1-alloy-boom-head-gate-rope-hook"];
export async function getBuildRepair() {
  const sb = supabaseAdmin();
  const { data: cats } = await sb.from("categories").select("id").in("slug", ["board-building", "build-and-repair"]);
  const sel = `*, brand:brands(*), category:categories(*), variants(${PUBLIC_VARIANT})`;
  const [a, b] = await Promise.all([
    sb.from("products").select(sel).in("category_id", (cats ?? []).map((c) => c.id)).eq("status", "active").eq("show_retail", true),
    sb.from("products").select(sel).in("slug", BUILD_REPAIR_EXTRA).eq("status", "active").eq("show_retail", true),
  ]);
  const all = [...((a.data ?? []) as ProductWithVariants[]), ...((b.data ?? []) as ProductWithVariants[])];
  // repair kits first, then parts; photos before placeholders
  const rank = (p: ProductWithVariants) => (p.category?.slug === "build-and-repair" ? 0 : 1) * 2 + (p.image_url?.startsWith("http") ? 0 : 1);
  return forShop(all).sort((x, y) => rank(x) - rank(y) || x.sort - y.sort);
}

/** Lowest RRP and the overall stock picture for product cards. */
export function summarise(p: ProductWithVariants) {
  const vs = p.variants.filter((v) => v.active);
  const prices = vs.map((v) => v.rrp_pence).filter((n): n is number => n !== null);
  const statuses = vs.map(stockStatus);
  const from = prices.length ? Math.min(...prices) : null;
  const varied = prices.length > 1 && Math.max(...prices) !== from;
  // Clearance "was" price: the old price of the cheapest line, shown struck through when it is higher.
  const cheapest = from === null ? undefined : vs.find((v) => v.rrp_pence === from && (v.was_pence ?? 0) > from);
  const was = cheapest?.was_pence ?? null;
  const status = statuses.includes("in_stock") ? "in_stock" : statuses.includes("low_stock") ? "low_stock"
    : statuses.includes("due_in") ? "due_in" : statuses.includes("special_order") ? "special_order"
    : statuses.includes("on_request") ? "on_request" : "out_of_stock";
  return { from, was, varied, status: status as ReturnType<typeof stockStatus> };
}

/** Headline numbers for the home page: variant lines that are in stock right now. */
export async function getStockStats() {
  const { count } = await supabaseAdmin().from("variants").select("id", { count: "exact", head: true })
    .eq("active", true).eq("track_stock", true).gt("stock_on_hand", 0);
  return { linesInStock: count ?? 0 };
}

export type MenuBrand = { id: string; slug: string; name: string; tagline: string | null; count: number; collections: { slug: string; name: string; count: number }[] };

/** Brands with their collections and product counts, for the header mega-menu. */
export async function getMenu(): Promise<MenuBrand[]> {
  const sb = supabaseAdmin();
  const [{ data: brands }, { data: cats }, { data: products }] = await Promise.all([
    sb.from("brands").select("id, slug, name, tagline, sort").eq("active", true).order("sort"),
    sb.from("categories").select("id, brand_id, slug, name, sort").order("sort"),
    sb.from("products").select(`brand_id, category_id, variants(${STOCK_COLS})`).eq("status", "active").eq("show_retail", true),
  ]);
  const byCat = new Map<string, number>();
  const byBrand = new Map<string, number>();
  forShop((products ?? []) as unknown as { brand_id: string; category_id: string | null; variants: Variant[] }[]).forEach((p) => {
    byBrand.set(p.brand_id, (byBrand.get(p.brand_id) ?? 0) + 1);
    if (p.category_id) byCat.set(p.category_id, (byCat.get(p.category_id) ?? 0) + 1);
  });
  return ((brands ?? []) as Brand[])
    .map((b) => ({
      id: b.id, slug: b.slug, name: b.name, tagline: b.tagline, count: byBrand.get(b.id) ?? 0,
      collections: ((cats ?? []) as Category[]).filter((c) => c.brand_id === b.id && (byCat.get(c.id) ?? 0) > 0)
        .map((c) => ({ slug: c.slug, name: c.name, count: byCat.get(c.id) ?? 0 })),
    }))
    .filter((b) => b.count > 0);
}
