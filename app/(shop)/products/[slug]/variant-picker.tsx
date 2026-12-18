"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart";
import { StockPill } from "@/components/ui";
import { money } from "@/lib/format";
import { retailBuyable, type StockStatus } from "@/lib/stock";
import { useT } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/translate";

type V = { id: string; sku: string; title: string; options: Record<string, string>; rrp_pence: number | null; was_pence?: number | null; status: StockStatus; due: string | null; trade_pence?: number | null };

export function VariantPicker({ product, variants }: { product: { name: string; slug: string; optionNames: string[]; specialOrder: boolean }; variants: V[] }) {
  const cart = useCart();
  const t = useT();
  const valLabel = (n: string, val: string) => n !== "Colour" ? val : val.split("/").map((part) => {
    const k = `colours.${part.trim()}` as MessageKey; const v = t(k); return v === k ? part.trim() : v;
  }).join(" / ");
  const optLabel = (n: string) => { const k = `options.${n}` as MessageKey; const v = t(k); return v === k ? n : v; };
  const names = product.optionNames.length ? product.optionNames : [];
  const firstGood = variants.find((v) => retailBuyable(v.status)) ?? variants[0];
  const [sel, setSel] = useState<Record<string, string>>(firstGood?.options ?? {});
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const current = useMemo(() => variants.find((v) => names.every((n) => v.options[n] === sel[n])) ?? (names.length ? undefined : variants[0]), [variants, names, sel]);
  const values = (n: string) => [...new Set(variants.map((v) => v.options[n]).filter(Boolean))];
  const statusFor = (n: string, val: string) => {
    const match = variants.filter((v) => v.options[n] === val && names.every((o) => o === n || !sel[o] || v.options[o] === sel[o]));
    return match.some((v) => retailBuyable(v.status));
  };

  const buyable = current && current.rrp_pence !== null && retailBuyable(current.status);
  const add = () => {
    if (!current || current.rrp_pence === null) return;
    cart.add({ variantId: current.id, sku: current.sku, name: product.name, variant: current.title === "Default" ? "" : current.title, unitPence: current.rrp_pence, qty, slug: product.slug });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className="mt-8 space-y-7">
      {current && typeof current.trade_pence === "number" && current.rrp_pence !== null ? (() => {
        const rrpEx = Math.round(current.rrp_pence / 1.2);
        const save = rrpEx - current.trade_pence;
        return (
          <div>
            <p className="eyebrow text-accent">Your trade price</p>
            <p className="tnum display mt-1 text-4xl normal-case!">{money(current.trade_pence)} <span className="text-base font-semibold text-ink/65">ex VAT</span></p>
            <p className="tnum mt-2 text-sm text-ink/70">
              <span className="line-through decoration-ink/40">RRP {money(rrpEx)} ex VAT</span> ({money(current.rrp_pence)} inc VAT)
              {save > 0 && <span className="ml-2 rounded-full bg-surf/15 px-2.5 py-0.5 font-semibold text-ink">Save {money(save)} ({Math.round((save / rrpEx) * 100)}%)</span>}
            </p>
            <Link href="/trade/catalog" className="mt-2 inline-block text-sm font-semibold text-accent underline-offset-4 hover:underline">Order at trade price in the trade portal</Link>
          </div>
        );
      })() : (
        <div>
          <p className="tnum display text-4xl normal-case!">{current ? (current.rrp_pence === null ? t("common.callForPrice") : money(current.rrp_pence)) : t("product.chooseOptions")}</p>
          {current && current.rrp_pence !== null && (current.was_pence ?? 0) > current.rrp_pence && (
            <p className="tnum mt-2 flex flex-wrap items-center gap-2 text-sm text-ink/70">
              <s className="decoration-ink/45">{t("common.was", { price: money(current.was_pence!) })}</s>
              <span className="rounded-full bg-[#d23b30] px-2.5 py-0.5 font-bold text-white">{t("common.save", { price: money(current.was_pence! - current.rrp_pence), pct: String(Math.round(((current.was_pence! - current.rrp_pence) / current.was_pence!) * 100)) })}</span>
            </p>
          )}
        </div>
      )}
      {names.map((n) => (
        <div key={n}>
          <p className="label">{optLabel(n)}</p>
          <div className="flex flex-wrap gap-2">
            {values(n).map((val) => {
              const on = sel[n] === val;
              const ok = statusFor(n, val);
              return (
                <button key={val} type="button" onClick={() => setSel((s) => ({ ...s, [n]: val }))}
                  aria-pressed={on}
                  className={`relative min-w-12 cursor-pointer rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition duration-200 ${on ? "border-accent bg-accent text-on-accent shadow-[0_8px_24px_-10px_rgba(58,209,255,.8)]" : "border-ink/15 bg-ink/[.04] text-ink hover:-translate-y-0.5 hover:border-accent/60"} ${ok || on ? "" : "text-ink/65! line-through decoration-ink/30"}`}>
                  {valLabel(n, val)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {current && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-line p-4 text-sm">
          <StockPill status={current.status} />
          {current.status !== "in_stock" && current.due && <span className="text-navy/70">{t("catalog.due")}: {current.due}</span>}
          {current.status === "special_order" && <span className="text-navy/70">{t("product.madeToOrder")}</span>}
          <span className="text-navy/65">{t("common.sku", { sku: current.sku })}</span>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-full border border-line">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-11 cursor-pointer place-items-center rounded-full text-lg hover:bg-foam" aria-label="−">−</button>
          <input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} className="tnum w-10 bg-transparent text-center font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" aria-label={t("product.quantity")} />
          <button type="button" onClick={() => setQty((q) => q + 1)} className="grid size-11 cursor-pointer place-items-center rounded-full text-lg hover:bg-foam" aria-label="+">+</button>
        </div>
        {buyable ? (
          <button onClick={add} className="btn btn-primary min-h-12 flex-1 text-base shadow-[0_14px_30px_-14px_rgba(0,79,159,.9)]">{added ? t("product.added") : current!.status === "special_order" ? t("product.orderSpecial") : t("product.addToBasket")}</button>
        ) : (
          <a href={`mailto:team@seaspritesports.com?subject=${encodeURIComponent(`Availability: ${product.name} ${current?.title ?? ""}`)}`} className="btn btn-ghost min-h-12 flex-1">{t("product.askAvailability")}</a>
        )}
        {added && <Link href="/basket" className="text-sm font-semibold text-ocean">{t("product.viewBasket")}</Link>}
      </div>
    </div>
  );
}
