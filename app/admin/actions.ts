"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireEdit } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { notifyStockChange } from "@/lib/webhooks";
import { applyOrderStock, markRetailPaid, returnOrderStock } from "@/lib/orders";
import { parseCsv } from "@/lib/csv";
import { slugify } from "@/lib/format";
import { pagePath, savePageHeaderValue } from "@/lib/page-headers";

const num = (v: FormDataEntryValue | null) => (v === null || String(v).trim() === "" ? null : Number(String(v).replace(/[£,]/g, "")));
const pence = (v: FormDataEntryValue | null) => { const n = num(v); return n === null || Number.isNaN(n) ? null : Math.round(n * 100); };
const str = (v: FormDataEntryValue | null) => (v === null || String(v).trim() === "" ? null : String(v).trim());

/* ---------- Stock ---------- */
export async function setStock(variantId: string, fd: FormData) {
  const { user } = await requireEdit(["stock", "hq"]);
  const sb = supabaseAdmin();
  const { data: v } = await sb.from("variants").select("stock_on_hand, stock_due, track_stock").eq("id", variantId).single();
  if (!v) return;
  const onHand = num(fd.get("on_hand"));
  const due = num(fd.get("due"));
  const dOn = onHand === null ? 0 : onHand - v.stock_on_hand;
  const dDue = due === null ? 0 : due - v.stock_due;
  const reason = String(fd.get("reason") || "adjustment") as "adjustment" | "delivery";
  if (dOn || dDue) await sb.rpc("apply_stock_movement", { p_variant: variantId, p_on_hand: dOn, p_due: dDue, p_reason: reason, p_note: str(fd.get("note")), p_user: user.id });
  const patch: Record<string, unknown> = {};
  if (fd.has("due_note")) patch.due_note = str(fd.get("due_note"));
  if (fd.has("availability")) patch.availability = String(fd.get("availability"));
  if (fd.has("track_stock")) patch.track_stock = fd.get("track_stock") === "on";
  if (Object.keys(patch).length) await sb.from("variants").update(patch).eq("id", variantId);
  await notifyStockChange([variantId]);
  revalidatePath("/admin/stock");
  revalidatePath("/", "layout");
}

/** "Goods in": move due stock onto the shelf. */
export async function receiveDelivery(variantId: string, fd: FormData) {
  const { user } = await requireEdit("stock");
  const qty = num(fd.get("qty"));
  if (!qty || qty <= 0) return;
  const sb = supabaseAdmin();
  const { data: v } = await sb.from("variants").select("stock_due").eq("id", variantId).single();
  await sb.rpc("apply_stock_movement", { p_variant: variantId, p_on_hand: qty, p_due: -Math.min(qty, v?.stock_due ?? 0), p_reason: "delivery", p_note: str(fd.get("note")), p_user: user.id });
  await notifyStockChange([variantId]);
  revalidatePath("/admin/stock");
}

/**
 * CSV columns (header row required, any order, all optional except sku):
 * sku, on_hand, due_quantity, due_note, trade_price, dealer_price, rrp
 */
export async function importStockCsv(_: unknown, fd: FormData) {
  const { user } = await requireEdit("stock");
  const file = fd.get("file") as File | null;
  if (!file || !file.size) return { error: "Choose a CSV file." };
  const rows = parseCsv(await file.text());
  const header = rows.shift()?.map((h) => h.trim().toLowerCase().replace(/\s+/g, "_")) ?? [];
  const col = (n: string) => header.indexOf(n);
  if (col("sku") === -1) return { error: "The CSV needs a 'sku' column." };
  const sb = supabaseAdmin();
  const { data: all } = await sb.from("variants").select("id, sku, stock_on_hand, stock_due");
  const bySku = new Map((all ?? []).map((v) => [v.sku.toUpperCase(), v]));
  let updated = 0; const missing: string[] = []; const changed: string[] = [];
  for (const r of rows) {
    const get = (n: string) => (col(n) === -1 ? null : r[col(n)]?.trim() || null);
    const v = bySku.get(String(get("sku")).toUpperCase());
    if (!v) { missing.push(String(get("sku"))); continue; }
    const onHand = get("on_hand") === null ? null : Number(get("on_hand"));
    const due = get("due_quantity") === null ? null : Number(get("due_quantity"));
    const dOn = onHand === null || Number.isNaN(onHand) ? 0 : onHand - v.stock_on_hand;
    const dDue = due === null || Number.isNaN(due) ? 0 : due - v.stock_due;
    if (dOn || dDue) await sb.rpc("apply_stock_movement", { p_variant: v.id, p_on_hand: dOn, p_due: dDue, p_reason: "import", p_note: `CSV: ${file.name}`, p_user: user.id });
    const patch: Record<string, unknown> = {};
    if (col("due_note") !== -1) patch.due_note = get("due_note");
    for (const [c, f] of [["trade_price", "trade_pence"], ["dealer_price", "dealer_pence"], ["rrp", "rrp_pence"]] as const)
      if (col(c) !== -1 && get(c) !== null) patch[f] = Math.round(Number(get(c)!.replace(/[£,]/g, "")) * 100);
    if (Object.keys(patch).length) await sb.from("variants").update(patch).eq("id", v.id);
    if (dOn || dDue || Object.keys(patch).length) { updated++; changed.push(v.id); }
  }
  await notifyStockChange(changed);
  revalidatePath("/admin/stock");
  return { ok: `Updated ${updated} of ${rows.length} rows.${missing.length ? ` Unknown SKUs: ${missing.slice(0, 10).join(", ")}${missing.length > 10 ? "…" : ""}` : ""}` };
}

/* ---------- Products ---------- */
export async function saveProduct(id: string | null, fd: FormData) {
  await requireEdit("products");
  const sb = supabaseAdmin();
  const name = String(fd.get("name") || "").trim();
  if (!name) return;
  const row = {
    name, brand_id: String(fd.get("brand_id")), category_id: str(fd.get("category_id")),
    description: str(fd.get("description")), image_url: str(fd.get("image_url")),
    status: String(fd.get("status") || "active"), show_retail: fd.get("show_retail") === "on", show_trade: fd.get("show_trade") === "on",
    special_order: fd.get("special_order") === "on", clearance: fd.get("clearance") === "on",
    trade_min_qty: Number(fd.get("trade_min_qty") || 1), trade_notes: str(fd.get("trade_notes")),
    option_names: String(fd.get("option_names") || "").split(",").map((s) => s.trim()).filter(Boolean),
  };
  if (id) {
    await sb.from("products").update(row).eq("id", id);
    revalidatePath(`/admin/products/${id}`);
  } else {
    let slug = slugify(name);
    const { data: clash } = await sb.from("products").select("id").eq("slug", slug).maybeSingle();
    if (clash) slug = `${slug}-${Date.now().toString(36)}`;
    const { data } = await sb.from("products").insert({ ...row, slug }).select("id").single();
    redirect(`/admin/products/${data!.id}`);
  }
  revalidatePath("/", "layout");
}

export async function saveVariant(productId: string, variantId: string | null, fd: FormData) {
  const { user } = await requireEdit("products");
  const sb = supabaseAdmin();
  const { data: product } = await sb.from("products").select("option_names").eq("id", productId).single();
  const options: Record<string, string> = {};
  for (const n of product?.option_names ?? []) { const v = str(fd.get(`opt_${n}`)); if (v) options[n] = v; }
  const row = {
    sku: String(fd.get("sku")).trim().toUpperCase(), title: Object.values(options).join(" / ") || "Default", options,
    rrp_pence: pence(fd.get("rrp")), was_pence: pence(fd.get("was")), trade_pence: pence(fd.get("trade")), dealer_pence: pence(fd.get("dealer")),
    track_stock: fd.get("track_stock") === "on", availability: String(fd.get("availability") || "in_stock"),
    due_note: str(fd.get("due_note")), active: fd.get("active") === "on",
  };
  if (variantId) await sb.from("variants").update(row).eq("id", variantId);
  else {
    const { data } = await sb.from("variants").insert({ ...row, product_id: productId }).select("id").single();
    const start = num(fd.get("on_hand"));
    if (data && start) await sb.rpc("apply_stock_movement", { p_variant: data.id, p_on_hand: start, p_due: 0, p_reason: "adjustment", p_note: "Opening stock", p_user: user.id });
  }
  revalidatePath(`/admin/products/${productId}`);
}

/* ---------- Orders ---------- */
export async function setOrderStatus(orderId: string, fd: FormData) {
  const { user } = await requireEdit(["orders", "hq"]);
  const to = String(fd.get("to"));
  const sb = supabaseAdmin();
  const { data: o } = await sb.from("orders").select("channel, status, number, account_id").eq("id", orderId).single();
  if (!o) return;
  if (to === "paid" && o.channel === "retail") await markRetailPaid(orderId);
  else await sb.from("orders").update({ status: to, staff_note: str(fd.get("staff_note")) ?? undefined }).eq("id", orderId);
  if (to === "confirmed" && o.channel === "trade") await applyOrderStock(orderId, "trade_order", user.id);
  if (to === "cancelled" || to === "refunded") await returnOrderStock(orderId, user.id);
  await sb.from("activities").insert({ account_id: o.account_id, order_id: orderId, kind: "system", body: `Order #${o.number}: ${o.status} → ${to}`, created_by: user.id });
  revalidatePath(`/admin/orders/${orderId}`);
}

/* ---------- Trade accounts ---------- */
export async function saveTradeAccount(id: string, fd: FormData) {
  const { user } = await requireEdit("trade");
  const sb = supabaseAdmin();
  const { data: before } = await sb.from("trade_accounts").select("status").eq("id", id).single();
  const status = String(fd.get("status"));
  await sb.from("trade_accounts").update({
    company_name: String(fd.get("company_name")), contact_name: str(fd.get("contact_name")), email: String(fd.get("email")),
    phone: str(fd.get("phone")), website: str(fd.get("website")), vat_number: str(fd.get("vat_number")),
    price_tier: String(fd.get("price_tier")), extra_discount_pct: Number(fd.get("extra_discount_pct") || 0),
    payment_terms: String(fd.get("payment_terms")), status, all_catalogs: fd.get("all_catalogs") === "on", notes: str(fd.get("notes")),
    ...(status === "approved" && before?.status !== "approved" ? { approved_at: new Date().toISOString() } : {}),
  }).eq("id", id);
  const catalogIds = fd.getAll("catalog_ids").map(String);
  await sb.from("account_catalogs").delete().eq("account_id", id);
  if (catalogIds.length) await sb.from("account_catalogs").insert(catalogIds.map((catalog_id) => ({ account_id: id, catalog_id })));
  if (before?.status !== status) await sb.from("activities").insert({ account_id: id, kind: "system", body: `Status changed: ${before?.status} → ${status}`, created_by: user.id });
  revalidatePath(`/admin/trade/${id}`);
}

export async function createTradeAccount(fd: FormData) {
  await requireEdit("trade");
  const { data } = await supabaseAdmin().from("trade_accounts").insert({
    company_name: String(fd.get("company_name")), email: String(fd.get("email")).toLowerCase(), status: "approved", approved_at: new Date().toISOString(),
  }).select("id").single();
  redirect(`/admin/trade/${data!.id}`);
}

/** Give a person a login on a trade account (creates the user if needed). */
export async function addTradeUser(accountId: string, fd: FormData) {
  await requireEdit("trade");
  const email = String(fd.get("email")).trim().toLowerCase();
  const sb = supabaseAdmin();
  const { data: list } = await sb.auth.admin.listUsers({ perPage: 1000 });
  let userId = list?.users.find((u) => u.email?.toLowerCase() === email)?.id;
  if (!userId) {
    const { data, error } = await sb.auth.admin.inviteUserByEmail(email);
    if (error || !data.user) {
      const pw = String(fd.get("password") || "");
      const created = await sb.auth.admin.createUser({ email, password: pw || undefined, email_confirm: true });
      userId = created.data.user?.id;
    } else userId = data.user.id;
  }
  if (userId) await sb.from("trade_users").upsert({ user_id: userId, account_id: accountId });
  revalidatePath(`/admin/trade/${accountId}`);
}

export async function removeTradeUser(accountId: string, userId: string) {
  await requireEdit("trade");
  await supabaseAdmin().from("trade_users").delete().eq("user_id", userId).eq("account_id", accountId);
  revalidatePath(`/admin/trade/${accountId}`);
}

export async function revokeKeyAdmin(accountId: string, keyId: string) {
  await requireEdit("trade");
  await supabaseAdmin().from("api_keys").update({ revoked_at: new Date().toISOString() }).eq("id", keyId);
  revalidatePath(`/admin/trade/${accountId}`);
}

export async function addNote(accountId: string, fd: FormData) {
  const { user } = await requireEdit("trade");
  const body = str(fd.get("body"));
  if (!body) return;
  await supabaseAdmin().from("activities").insert({ account_id: accountId, kind: String(fd.get("kind") || "note"), body, created_by: user.id });
  revalidatePath(`/admin/trade/${accountId}`);
}

/* ---------- Catalogs ---------- */
export async function saveCatalog(id: string | null, fd: FormData) {
  await requireEdit("catalogs");
  const sb = supabaseAdmin();
  const row = { name: String(fd.get("name")), description: str(fd.get("description")) };
  let catalogId = id;
  if (id) await sb.from("catalogs").update(row).eq("id", id);
  else catalogId = (await sb.from("catalogs").insert(row).select("id").single()).data!.id;
  const brandIds = fd.getAll("brand_ids").map(String);
  const productIds = fd.getAll("product_ids").map(String);
  await sb.from("catalog_brands").delete().eq("catalog_id", catalogId!);
  await sb.from("catalog_products").delete().eq("catalog_id", catalogId!);
  if (brandIds.length) await sb.from("catalog_brands").insert(brandIds.map((brand_id) => ({ catalog_id: catalogId, brand_id })));
  if (productIds.length) await sb.from("catalog_products").insert(productIds.map((product_id) => ({ catalog_id: catalogId, product_id })));
  if (!id) redirect(`/admin/catalogs/${catalogId}`);
  revalidatePath(`/admin/catalogs/${catalogId}`);
}

export async function saveSettings(fd: FormData) {
  await requireEdit("settings");
  await supabaseAdmin().from("settings").upsert({ key: "shipping", value: { free_over_pence: pence(fd.get("free_over")) ?? 5000, flat_pence: pence(fd.get("flat")) ?? 795 } });
  revalidatePath("/admin/settings");
}

/* ---------- Home page hero ---------- */
const MEDIA = "site-media";
export async function heroUploadUrl(kind: "video" | "poster" | "product" | "banner", filename: string) {
  await requireEdit(kind === "product" ? ["products", "website"] : "website");
  const sb = supabaseAdmin();
  const { data: buckets } = await sb.storage.listBuckets();
  if (!buckets?.some((b) => b.name === MEDIA)) await sb.storage.createBucket(MEDIA, { public: true });
  const ext = (filename.split(".").pop() || (kind === "video" ? "mp4" : "jpg")).toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = kind === "product" ? `products/${Date.now()}.${ext}` : kind === "banner" ? `banners/${Date.now()}.${ext}` : `hero/${kind}-${Date.now()}.${ext}`;
  const { data, error } = await sb.storage.from(MEDIA).createSignedUploadUrl(path);
  if (error || !data) return { error: error?.message ?? "Could not start the upload" };
  return { path, token: data.token, publicUrl: sb.storage.from(MEDIA).getPublicUrl(path).data.publicUrl };
}

export async function saveHero(fd: FormData) {
  await requireEdit("website");
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  await supabaseAdmin().from("settings").upsert({ key: "hero", value: {
    video_url: s("video_url"), poster_url: s("poster_url"), heading: s("heading"), subtext: s("subtext"),
    cta1_label: s("cta1_label"), cta1_href: s("cta1_href") || "/brands/ezzy", cta2_label: s("cta2_label"), cta2_href: s("cta2_href") || "/trade",
    overlay: Math.min(90, Math.max(0, Number(s("overlay")) || 55)), import_tried: true,
  } });
  revalidatePath("/");
  revalidatePath("/admin/homepage");
}

/* ---------- Page header banners ---------- */
export async function savePageHeader(key: string, fd: FormData) {
  await requireEdit("website");
  if (!/^[a-z0-9-]+$/.test(key)) return;
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const tint = s("tint") === "dark" || s("tint") === "none" ? (s("tint") as "dark" | "none") : "blue";
  const focus = s("focus") === "top" || s("focus") === "bottom" ? (s("focus") as "top" | "bottom") : "center";
  const strength = Number(s("strength"));
  await savePageHeaderValue(key, fd.get("reset") ? null : {
    image_url: s("image_url"), video_url: s("video_url"), tint, focus,
    strength: Math.min(90, Math.max(0, Number.isFinite(strength) && s("strength") !== "" ? strength : 55)),
    eyebrow: s("eyebrow"), heading: s("heading"), subtext: s("subtext"), button_label: s("button_label"), button_href: s("button_href"),
  });
  revalidatePath(pagePath(key));
  revalidatePath("/admin/headers", "layout");
  redirect(`/admin/headers/${key}?saved=1`);
}
