import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { markRetailPaid } from "@/lib/orders";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request) {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) return NextResponse.json({ error: "Stripe not configured" }, { status: 501 });
  const sig = req.headers.get("stripe-signature") ?? "";
  let event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object;
    const orderId = s.metadata?.order_id;
    if (orderId && s.payment_status === "paid") await markRetailPaid(orderId, typeof s.payment_intent === "string" ? s.payment_intent : null);
  }
  if (event.type === "checkout.session.expired") {
    const orderId = event.data.object.metadata?.order_id;
    if (orderId) await supabaseAdmin().from("orders").update({ status: "cancelled" }).eq("id", orderId).eq("status", "pending_payment");
  }
  return NextResponse.json({ received: true });
}
