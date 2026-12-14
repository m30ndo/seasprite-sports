"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useCart } from "@/components/cart";
import { money } from "@/lib/format";
import { checkout } from "./actions";
import { useT } from "@/lib/i18n/client";
import { Lock, Minus, Package, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";

export function BasketView({ stripeLive }: { stripeLive: boolean }) {
  const cart = useCart();
  const t = useT();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!cart.ready) return null;
  if (!cart.lines.length) return (
    <div className="py-24 text-center">
      <span className="mx-auto grid size-20 place-items-center rounded-full bg-foam text-ocean"><ShoppingBag className="size-9" aria-hidden /></span>
      <h1 className="display mt-6 text-4xl">{t("basket.empty")}</h1>
      <Link href="/" className="btn btn-primary mt-8">{t("basket.keepShopping")}</Link>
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
        <h1 className="display text-5xl">{t("basket.title")}</h1>
        <div className="mt-6 rounded-2xl bg-foam p-4">
          <p className="flex items-center gap-2 text-sm font-semibold"><Truck className="size-4 text-ocean" aria-hidden />{shipping ? `${money(5000 - cart.subtotal)} → ${t("ui.perkShipping")}` : t("ui.perkShipping")}</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round((cart.subtotal / 5000) * 100))}>
            <div className="h-full rounded-full bg-gradient-to-r from-ocean to-kelp transition-[width] duration-500" style={{ width: `${Math.min(100, (cart.subtotal / 5000) * 100)}%` }} />
          </div>
        </div>
        <ul className="mt-6 space-y-3">
          {cart.lines.map((l) => (
            <li key={l.variantId} className="flex items-center gap-4 rounded-2xl border border-line p-3 pr-4">
              <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-foam to-mist text-ocean"><Package className="size-6" aria-hidden /></span>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${l.slug}`} className="font-semibold hover:text-ocean">{l.name}</Link>
                {l.variant && <p className="text-sm text-navy/60">{l.variant}</p>}
                <p className="text-xs text-navy/40">{t("common.sku", { sku: l.sku })}</p>
              </div>
              <div className="flex items-center rounded-full border border-line">
                <button type="button" onClick={() => cart.setQty(l.variantId, l.qty - 1)} className="grid size-9 cursor-pointer place-items-center rounded-full hover:bg-foam" aria-label="−"><Minus className="size-3.5" /></button>
                <input type="number" min={0} value={l.qty} onChange={(e) => cart.setQty(l.variantId, Number(e.target.value) || 0)} className="tnum w-8 bg-transparent text-center text-sm font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" aria-label={t("basket.quantityOf", { name: l.name })} />
                <button type="button" onClick={() => cart.setQty(l.variantId, l.qty + 1)} className="grid size-9 cursor-pointer place-items-center rounded-full hover:bg-foam" aria-label="+"><Plus className="size-3.5" /></button>
              </div>
              <p className="tnum w-24 text-right font-semibold">{money(l.unitPence * l.qty)}</p>
              <button onClick={() => cart.setQty(l.variantId, 0)} className="grid size-9 cursor-pointer place-items-center rounded-full text-navy/40 transition hover:bg-coral/10 hover:text-coral" aria-label={t("basket.removeItem", { name: l.name })}><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
        <dl className="ml-auto mt-6 w-72 space-y-1 text-sm">
          <div className="flex justify-between"><dt>{t("basket.subtotal")}</dt><dd className="tnum">{money(cart.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{t("basket.delivery")}</dt><dd className="tnum">{shipping ? money(shipping) : t("basket.free")}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>{t("basket.total")}</dt><dd className="tnum">{money(cart.subtotal + shipping)}</dd></div>
          <p className="text-xs text-navy/50">{t("basket.incVat")}</p>
        </dl>
      </div>
      <form action={submit} className="card shadow-soft h-fit space-y-4 p-6 lg:sticky lg:top-36">
        <h2 className="text-lg font-bold">{t("basket.deliveryDetails")}</h2>
        <div><label className="label" htmlFor="name">{t("basket.fullName")}</label><input id="name" name="name" required className="input" autoComplete="name" /></div>
        <div><label className="label" htmlFor="email">{t("basket.email")}</label><input id="email" name="email" type="email" required className="input" autoComplete="email" /></div>
        <div><label className="label" htmlFor="phone">{t("basket.phone")}</label><input id="phone" name="phone" className="input" autoComplete="tel" /></div>
        <div><label className="label" htmlFor="line1">{t("basket.address")}</label><input id="line1" name="line1" required className="input" autoComplete="address-line1" /></div>
        <input name="line2" className="input" aria-label={t("basket.address2")} autoComplete="address-line2" />
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label" htmlFor="city">{t("basket.town")}</label><input id="city" name="city" required className="input" autoComplete="address-level2" /></div>
          <div><label className="label" htmlFor="postcode">{t("basket.postcode")}</label><input id="postcode" name="postcode" required className="input" autoComplete="postal-code" /></div>
        </div>
        <input type="hidden" name="country" value="GB" />
        {error && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral">{error}</p>}
        <button disabled={pending} className="btn btn-primary min-h-12 w-full text-base"><Lock className="size-4" aria-hidden />{pending ? t("basket.oneMoment") : stripeLive ? t("basket.pay") : t("basket.placeTest")}</button>
        {!stripeLive && <p className="text-xs text-navy/50">{t("basket.testNote")}</p>}
      </form>
    </div>
  );
}
