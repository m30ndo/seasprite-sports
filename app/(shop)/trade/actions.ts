"use server";
import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { currentUser, requireTrade, tradeAccountFor } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { tradeCatalog } from "@/lib/trade";
import { tradeOrderable } from "@/lib/stock";
import { getT } from "@/lib/i18n/server";
import { sendTestWebhook } from "@/lib/webhooks";

export async function applyForTrade(_: unknown, fd: FormData) {
  const user = await currentUser();
  if (!user) redirect("/signin?next=/trade/apply");
  if (await tradeAccountFor(user.id)) redirect("/trade");
  const f = Object.fromEntries(fd) as Record<string, string>;
  if (!f.company_name?.trim()) return { error: (await getT())("errors.businessName") };
  const sb = supabaseAdmin();
  const { data: acct, error } = await sb.from("trade_accounts").insert({
    company_name: f.company_name.trim(), contact_name: f.contact_name || null, email: user.email!, phone: f.phone || null,
    website: f.website || null, vat_number: f.vat_number || null,
    address: { line1: f.line1 || null, city: f.city || null, postcode: f.postcode || null },
    notes: f.about ? `Application: ${f.about}` : null,
  }).select("id").single();
  if (error) return { error: error.message };
  await sb.from("trade_users").insert({ user_id: user.id, account_id: acct.id });
  await sb.from("activities").insert({ account_id: acct.id, kind: "system", body: "Trade application submitted on the website." });
  redirect("/trade");
}

const OrderInput = z.object({
  lines: z.array(z.object({ sku: z.string(), qty: z.number().int().min(1).max(999) })).min(1).max(300),
  customer_ref: z.string().max(60).optional(),
  notes: z.string().max(1000).optional(),
});

export async function placeTradeOrder(raw: unknown) {
  const { user, account } = await requireTrade();
  if (account.status !== "approved") return { error: (await getT())("errors.notApproved") };
  const parsed = OrderInput.safeParse(raw);
  if (!parsed.success) return { error: (await getT())("errors.addItem") };
  const catalog = await tradeCatalog(account);
  const bySku = new Map(catalog.map((r) => [r.sku, r]));
  const lines = [];
  for (const l of parsed.data.lines) {
    const r = bySku.get(l.sku);
    if (!r) return { error: (await getT())("errors.notInCatalogue", { sku: l.sku }) };
    if (r.price_pence === null) return { error: (await getT())("errors.poa", { name: `${r.product} ${r.variant}` }) };
    if (!tradeOrderable(r.status)) return { error: (await getT())("errors.outOfStock", { name: `${r.product} ${r.variant}` }) };
    lines.push({ variant_id: r.variant_id, sku: r.sku, name: r.variant === "Default" ? r.product : `${r.product} – ${r.variant}`, qty: l.qty, unit_pence: r.price_pence, line_pence: r.price_pence * l.qty });
  }
  const subtotal = lines.reduce((n, l) => n + l.line_pence, 0);
  const vat = Math.round(subtotal * 0.2);
  const sb = supabaseAdmin();
  const { data: order, error } = await sb.from("orders").insert({
    channel: "trade", status: "submitted", user_id: user.id, account_id: account.id, email: user.email!, name: account.company_name,
    phone: account.phone, shipping_address: account.address, subtotal_pence: subtotal, vat_pence: vat, total_pence: subtotal + vat,
    prices_include_vat: false, customer_ref: parsed.data.customer_ref || null, notes: parsed.data.notes || null,
  }).select("id, number").single();
  if (error || !order) return { error: (await getT())("errors.tradeFailed") };
  await sb.from("order_lines").insert(lines.map((l) => ({ ...l, order_id: order.id })));
  await sb.from("activities").insert({ account_id: account.id, order_id: order.id, kind: "system", body: `Trade order #${order.number} placed online.` });
  revalidatePath("/trade/orders");
  return { ok: order.number as number };
}

export async function createApiKey(fd: FormData) {
  const { account } = await requireTrade();
  if (account.status !== "approved") return;
  const name = String(fd.get("name") || "API key").slice(0, 60);
  const key = `ss_live_${randomBytes(24).toString("base64url")}`;
  await supabaseAdmin().from("api_keys").insert({
    account_id: account.id, name, prefix: key.slice(0, 12), key_hash: createHash("sha256").update(key).digest("hex"),
  });
  redirect(`/trade/api?new=${encodeURIComponent(key)}`);
}

export async function revokeApiKey(id: string) {
  const { account } = await requireTrade();
  await supabaseAdmin().from("api_keys").update({ revoked_at: new Date().toISOString() }).eq("id", id).eq("account_id", account.id);
  revalidatePath("/trade/api");
}

/** Send a signed test update to the account's webhook and show what their server answered. */
export async function testWebhook() {
  const { account } = await requireTrade();
  if (account.status !== "approved") return;
  const res = await sendTestWebhook(account.id);
  redirect(`/trade/api?test=${res ? res.status : "none"}`);
}

export async function saveWebhook(fd: FormData) {
  const { account } = await requireTrade();
  if (account.status !== "approved") return;
  const url = String(fd.get("url") || "").trim();
  const sb = supabaseAdmin();
  await sb.from("webhooks").delete().eq("account_id", account.id);
  if (url) {
    if (!/^https:\/\//.test(url)) redirect("/trade/api?error=webhook");
    await sb.from("webhooks").insert({ account_id: account.id, url, secret: `whsec_${randomBytes(18).toString("base64url")}` });
  }
  revalidatePath("/trade/api");
}
