"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = { variantId: string; sku: string; name: string; variant: string; unitPence: number; qty: number; slug: string };
type Cart = { lines: CartLine[]; count: number; subtotal: number; add: (l: CartLine) => void; setQty: (variantId: string, qty: number) => void; clear: () => void; ready: boolean };

const Ctx = createContext<Cart | null>(null);
const KEY = "seasprite-basket-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setLines(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* empty basket */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(lines)); }, [lines, ready]);

  const value = useMemo<Cart>(() => ({
    lines, ready,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((n, l) => n + l.qty * l.unitPence, 0),
    add: (l) => setLines((cur) => {
      const i = cur.findIndex((c) => c.variantId === l.variantId);
      if (i === -1) return [...cur, l];
      const next = [...cur]; next[i] = { ...next[i], qty: next[i].qty + l.qty }; return next;
    }),
    setQty: (id, qty) => setLines((cur) => qty <= 0 ? cur.filter((c) => c.variantId !== id) : cur.map((c) => (c.variantId === id ? { ...c, qty } : c))),
    clear: () => setLines([]),
  }), [lines, ready]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

export function CartCount() {
  const { count, ready } = useCart();
  if (!ready || !count) return null;
  return <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-sun px-1 text-[11px] font-bold text-navy ring-2 ring-white">{count}</span>;
}
