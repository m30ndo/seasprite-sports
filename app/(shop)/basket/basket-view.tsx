"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useCart } from "@/components/cart";
import { money } from "@/lib/format";
import { checkout } from "./actions";

export function BasketView({ stripeLive }: { stripeLive: boolean }) {
  const cart = useCart();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!cart.ready) return null;
  if (!cart.lines.length) return (
    <div className="py-20 text-center">
      <h1 className="display text-4xl">Your basket is empty</h1>
      <Link href="/" className="btn btn-primary mt-8">Keep shopping</Link>
    </div>
  );
  const shipping = cart.subtotal >= 5000 ? 0 : 795;

  async function submit(fd: FormData) {
    setError(null);
    const f = Object.fromEntries(fd) as Record<string, string>;
    start(async () => {
      const res = await checkout({ ...f, lines: cart.lines.map((l) => ({ variantId: l.variantId, qty: l.qty })) });
      if (res && "error" in res) setError(res.error);
    });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div>
        <h1 className="display text-4xl">Basket</h1>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {cart.lines.map((l) => (
            <li key={l.variantId} className="flex items-center gap-4 py-4">
              <div className="flex-1">
                <Link href={`/products/${l.slug}`} className="font-semibold hover:text-ocean">{l.name}</Link>
                {l.variant && <p className="text-sm text-navy/60">{l.variant}</p>}
                <p className="text-xs text-navy/40">SKU {l.sku}</p>
              </div>
              <input type="number" min={0} value={l.qty} onChange={(e) => cart.setQty(l.variantId, Number(e.target.value) || 0)} className="input w-16! text-center" aria-label={`Quantity of ${l.name}`} />
              <p className="tnum w-24 text-right font-semibold">{money(l.unitPence * l.qty)}</p>
              <button onClick={() => cart.setQty(l.variantId, 0)} className="text-sm text-navy/50 hover:text-coral" aria-label={`Remove ${l.name}`}>Remove</button>
            </li>
          ))}
        </ul>
        <dl className="ml-auto mt-6 w-72 space-y-1 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tnum">{money(cart.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>UK delivery</dt><dd className="tnum">{shipping ? money(shipping) : "Free"}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>Total</dt><dd className="tnum">{money(cart.subtotal + shipping)}</dd></div>
          <p className="text-xs text-navy/50">Prices include VAT.</p>
        </dl>
      </div>
      <form action={submit} className="card h-fit space-y-4 p-6">
        <h2 className="text-lg font-bold">Delivery details</h2>
        <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required className="input" autoComplete="name" /></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" autoComplete="email" /></div>
        <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" className="input" autoComplete="tel" /></div>
        <div><label className="label" htmlFor="line1">Address</label><input id="line1" name="line1" required className="input" autoComplete="address-line1" /></div>
        <input name="line2" className="input" aria-label="Address line 2" autoComplete="address-line2" />
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label" htmlFor="city">Town</label><input id="city" name="city" required className="input" autoComplete="address-level2" /></div>
          <div><label className="label" htmlFor="postcode">Postcode</label><input id="postcode" name="postcode" required className="input" autoComplete="postal-code" /></div>
        </div>
        <input type="hidden" name="country" value="GB" />
        {error && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral">{error}</p>}
        <button disabled={pending} className="btn btn-primary w-full">{pending ? "One moment…" : stripeLive ? "Pay securely" : "Place test order"}</button>
        {!stripeLive && <p className="text-xs text-navy/50">Test mode: Stripe isn&rsquo;t connected yet, so this creates an order awaiting payment.</p>}
      </form>
    </div>
  );
}
