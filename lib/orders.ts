import "server-only";
import { supabaseAdmin } from "./supabase";
import { notifyStockChange } from "./webhooks";

/**
 * Take stock for an order's lines exactly once (paid retail order, or confirmed trade order).
 * Each line takes what's on the shelf first, then allocates the rest from stock due in.
 * Anything beyond that is a back order / special order and never pushes stock below zero.
 */
export async function applyOrderStock(orderId: string, reason: "sale" | "trade_order", userId?: string) {
  const sb = supabaseAdmin();
  const { data: claimed } = await sb.from("orders").update({ stock_applied: true }).eq("id", orderId).eq("stock_applied", false).select("id, number").maybeSingle();
  if (!claimed) return; // already applied
  const ref = `Order #${claimed.number}`;
  const { data: lines } = await sb.from("order_lines").select("variant_id, qty").eq("order_id", orderId);
  const ids: string[] = [];
  for (const l of lines ?? []) {
    if (!l.variant_id) continue;
    const { data: v } = await sb.from("variants").select("track_stock, stock_on_hand, stock_due").eq("id", l.variant_id).single();
    if (!v?.track_stock) continue;
    const fromShelf = Math.min(l.qty, Math.max(0, v.stock_on_hand));
    const fromDue = Math.min(l.qty - fromShelf, v.stock_due);
    const short = l.qty - fromShelf - fromDue;
    if (!fromShelf && !fromDue) continue;
    await sb.rpc("apply_stock_movement", {
      p_variant: l.variant_id, p_on_hand: -fromShelf, p_due: -fromDue, p_reason: reason, p_reference: ref, p_user: userId ?? null,
      p_note: [fromDue && `${fromDue} allocated from stock due in`, short && `${short} on back order`].filter(Boolean).join("; ") || null,
    });
    ids.push(l.variant_id);
  }
  if (ids.length) await notifyStockChange(ids);
}

/** Reverse exactly what an order took when it's cancelled or refunded. */
export async function returnOrderStock(orderId: string, userId?: string) {
  const sb = supabaseAdmin();
  const { data: claimed } = await sb.from("orders").update({ stock_applied: false }).eq("id", orderId).eq("stock_applied", true).select("id, number").maybeSingle();
  if (!claimed) return;
  const ref = `Order #${claimed.number}`;
  const { data: moves } = await sb.from("stock_movements").select("variant_id, on_hand_delta, due_delta").eq("reference", ref);
  const totals = new Map<string, { on: number; due: number }>();
  for (const m of moves ?? []) {
    const t = totals.get(m.variant_id) ?? { on: 0, due: 0 };
    t.on += m.on_hand_delta; t.due += m.due_delta; totals.set(m.variant_id, t);
  }
  const ids: string[] = [];
  for (const [variant, t] of totals) {
    if (!t.on && !t.due) continue;
    await sb.rpc("apply_stock_movement", { p_variant: variant, p_on_hand: -t.on, p_due: -t.due, p_reason: "cancel", p_reference: ref, p_user: userId ?? null });
    ids.push(variant);
  }
  if (ids.length) await notifyStockChange(ids);
}

export async function markRetailPaid(orderId: string, paymentIntent?: string | null) {
  const sb = supabaseAdmin();
  await sb.from("orders").update({ status: "paid", stripe_payment_intent: paymentIntent ?? null }).eq("id", orderId).eq("status", "pending_payment");
  await applyOrderStock(orderId, "sale");
}
