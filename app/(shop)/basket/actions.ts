"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
import { currentUser } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { SITE } from "@/lib/format";
import { retailBuyable, stockStatus } from "@/lib/stock";

const Input = z.object({
  lines: z.array(z.object({ variantId: z.string().uuid(), qty: z.number().int().min(1).max(50) })).min(1).max(50),
  email: z.string().email(),
  name: z.string().min(2),
  phone: z.string().optional(),
  line1: z.string().min(2), line2: z.string().optional(), city: z.string().min(2), postcode: z.string().min(4), country: z.string().default("GB"),
});

export async function checkout(raw: unknown): Promise<{ error: string } | never> {
  const parsed = Input.safeParse(raw);
  if (!parsed.success) return { error: "Please fill in your name, email and delivery address." };
  const input = parsed.data;
  const sb = supabaseAdmin();
  const ids = input.lines.map((l) => l.variantId);
  const { data: variants } = await sb.from("variants")
    .select("id, sku, title, rrp_pence, track_stock, availability, stock_on_hand, stock_due, due_note, due_date, active, product:products!inner(name, status, show_retail)")
    .in("id", ids);
  const lines = [];
  for (const l of input.lines) {
    const v = variants?.find((x) => x.id === l.variantId);
    const p = v?.product as unknown as { name: string; status: string; show_retail: boolean } | undefined;
    if (!v || !p || !v.active || p.status !== "active" || !p.show_retail || v.rrp_pence === null) return { error: "Something in your basket is no longer available. Please remove it and try again." };
    const status = stockStatus(v as never);
    if (!retailBuyable(status)) return { error: `${p.name} ${v.title} is out of stock.` };
    if (v.track_stock && status !== "special_order" && v.stock_on_hand < l.qty) return { error: `Only ${v.stock_on_hand} of ${p.name} ${v.title} left in stock.` };
    lines.push({ variant_id: v.id, sku: v.sku, name: v.title === "Default" ? p.name : `${p.name} – ${v.title}`, qty: l.qty, unit_pence: v.rrp_pence, line_pence: v.rrp_pence * l.qty });
  }
  const { data: shipSetting } = await sb.from("settings").select("value").eq("key", "shipping").single();
  const ship = (shipSetting?.value ?? { free_over_pence: 5000, flat_pence: 795 }) as { free_over_pence: number; flat_pence: number };
  const subtotal = lines.reduce((n, l) => n + l.line_pence, 0);
  const shipping = input.country === "GB" && subtotal >= ship.free_over_pence ? 0 : ship.flat_pence;
  const total = subtotal + shipping;
  const user = await currentUser();

  const { data: order, error } = await sb.from("orders").insert({
    channel: "retail", status: "pending_payment", user_id: user?.id ?? null, email: input.email.toLowerCase(), name: input.name, phone: input.phone || null,
    shipping_address: { line1: input.line1, line2: input.line2 || null, city: input.city, postcode: input.postcode.toUpperCase(), country: input.country },
    subtotal_pence: subtotal, shipping_pence: shipping, total_pence: total, vat_pence: total - Math.round(total / 1.2), prices_include_vat: true,
  }).select("id, number").single();
  if (error || !order) return { error: "We couldn't create your order. Please try again." };
  await sb.from("order_lines").insert(lines.map((l) => ({ ...l, order_id: order.id })));

  if (!stripe) redirect(`/checkout/done?order=${order.id}&test=1`);

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: input.email,
    client_reference_id: order.id,
    metadata: { order_id: order.id },
    line_items: [
      ...lines.map((l) => ({ quantity: l.qty, price_data: { currency: "gbp", unit_amount: l.unit_pence, product_data: { name: l.name, metadata: { sku: l.sku } } } })),
      ...(shipping ? [{ quantity: 1, price_data: { currency: "gbp", unit_amount: shipping, product_data: { name: "UK delivery" } } }] : []),
    ],
    success_url: `${SITE.url}/checkout/done?order=${order.id}`,
    cancel_url: `${SITE.url}/basket`,
  });
  await sb.from("orders").update({ stripe_session_id: session.id }).eq("id", order.id);
  redirect(session.url!);
}
