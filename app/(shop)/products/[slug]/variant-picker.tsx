"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart";
import { StockPill } from "@/components/ui";
import { money } from "@/lib/format";
import { retailBuyable, type StockStatus } from "@/lib/stock";

type V = { id: string; sku: string; title: string; options: Record<string, string>; rrp_pence: number | null; status: StockStatus; on_hand: number | null; due_qty: number; due: string | null };

export function VariantPicker({ product, variants }: { product: { name: string; slug: string; optionNames: string[]; specialOrder: boolean }; variants: V[] }) {
  const cart = useCart();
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
    <div className="mt-8 space-y-6">
      <p className="tnum text-3xl font-bold">{current ? (current.rrp_pence === null ? "Call for price" : money(current.rrp_pence)) : "Choose options"}</p>
      {names.map((n) => (
        <div key={n}>
          <p className="label">{n}</p>
          <div className="flex flex-wrap gap-2">
            {values(n).map((val) => {
              const on = sel[n] === val;
              const ok = statusFor(n, val);
              return (
                <button key={val} type="button" onClick={() => setSel((s) => ({ ...s, [n]: val }))}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${on ? "border-ocean bg-ocean text-white" : "border-line hover:border-navy"} ${ok || on ? "" : "opacity-50"}`}>
                  {val}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {current && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <StockPill status={current.status} />
          {current.on_hand !== null && current.on_hand > 0 && <span>{current.on_hand} in our Rustington warehouse</span>}
          {current.due_qty > 0 && <span className="text-navy/70">{current.due_qty} more due{current.due ? ` (${current.due})` : ""}</span>}
          {current.status === "special_order" && <span className="text-navy/70">Made to order: we&rsquo;ll confirm the delivery date by email.</span>}
          <span className="text-navy/40">SKU {current.sku}</span>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} className="input w-20! text-center" aria-label="Quantity" />
        {buyable ? (
          <button onClick={add} className="btn btn-primary min-w-48">{added ? "Added ✓" : current!.status === "special_order" ? "Order (special order)" : "Add to basket"}</button>
        ) : (
          <a href={`mailto:team@seaspritesports.com?subject=${encodeURIComponent(`Availability: ${product.name} ${current?.title ?? ""}`)}`} className="btn btn-ghost min-w-48">Ask about availability</a>
        )}
        {added && <Link href="/basket" className="text-sm font-semibold text-ocean">View basket →</Link>}
      </div>
    </div>
  );
}
