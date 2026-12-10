import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { money } from "@/lib/format";
import { ClearBasket } from "./clear-basket";

export const metadata = { title: "Thank you" };

export default async function Done({ searchParams }: { searchParams: Promise<{ order?: string; test?: string }> }) {
  const { order: id, test } = await searchParams;
  const { data: order } = id ? await supabaseAdmin().from("orders").select("number, email, total_pence, status").eq("id", id).maybeSingle() : { data: null };
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <ClearBasket />
      <p className="eyebrow text-ocean">Order {order ? `#${order.number}` : "received"}</p>
      <h1 className="display mt-3 text-5xl">Thanks, you&rsquo;re all set</h1>
      {order && <p className="mt-6 text-navy/75">We&rsquo;ve sent a confirmation to {order.email}. Total {money(order.total_pence)}.</p>}
      {test && <p className="mt-4 rounded-lg bg-sun/20 p-3 text-sm">Test order: Stripe isn&rsquo;t connected, so this order is waiting for payment in the admin.</p>}
      <Link href="/" className="btn btn-primary mt-10">Back to the shop</Link>
    </div>
  );
}
