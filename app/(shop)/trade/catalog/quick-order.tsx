"use client";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import type { TradeRow } from "@/lib/trade";
import { money } from "@/lib/format";
import { StockPill } from "@/components/ui";
import { tradeOrderable } from "@/lib/stock";
import { placeTradeOrder } from "../actions";
import { useT } from "@/lib/i18n/client";

export function QuickOrder({ rows, tier, company }: { rows: TradeRow[]; tier: string; company: string }) {
  const t = useT();
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("");
  const [onlyStock, setOnlyStock] = useState(false);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [ref, setRef] = useState("");
  const [notes, setNotes] = useState("");
  const [msg, setMsg] = useState<{ ok?: number; error?: string } | null>(null);
  const [pending, start] = useTransition();

  const brands = [...new Set(rows.map((r) => r.brand))];
  const shown = useMemo(() => rows.filter((r) =>
    (!brand || r.brand === brand) &&
    (!onlyStock || r.status === "in_stock" || r.status === "low_stock") &&
    (!q || `${r.product} ${r.variant} ${r.sku}`.toLowerCase().includes(q.toLowerCase()))), [rows, q, brand, onlyStock]);
  const picked = rows.filter((r) => qty[r.sku] > 0);
  const subtotal = picked.reduce((n, r) => n + (r.price_pence ?? 0) * qty[r.sku], 0);

  const submit = () => start(async () => {
    const res = await placeTradeOrder({ lines: picked.map((r) => ({ sku: r.sku, qty: qty[r.sku] })), customer_ref: ref || undefined, notes: notes || undefined });
    setMsg(res);
    if (res && "ok" in res) { setQty({}); setRef(""); setNotes(""); }
  });

  return (
    <div className="grid gap-8 2xl:grid-cols-[1fr_300px]">
      <div className="min-w-0">
        <p className="eyebrow text-ocean">{t("catalog.pricesExVat", { company, tier: tier === "dealer" ? t("trade.dealer") : t("trade.standard") })}</p>
        <h1 className="display mt-1 text-4xl">{t("catalog.heading")}</h1>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("catalog.search")} className="input max-w-xs" aria-label={t("catalog.search")} />
          <select value={brand} onChange={(e) => setBrand(e.target.value)} className="input w-auto!" aria-label={t("catalog.brand")}>
            <option value="">{t("catalog.allBrands")}</option>{brands.map((b) => <option key={b}>{b}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} /> {t("catalog.inStockOnly")}</label>
          <a href="/trade/catalog/export" className="ml-auto text-sm font-semibold text-ocean">{t("catalog.csv")}</a>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="table">
            <thead><tr><th>{t("catalog.product")}</th><th>{t("catalog.option")}</th><th>{t("catalog.sku")}</th><th>{t("catalog.stock")}</th><th className="text-right">{t("catalog.onHand")}</th><th>{t("catalog.due")}</th><th className="text-right">{t("catalog.yourPrice")}</th><th className="text-right">{t("catalog.rrp")}</th><th>{t("catalog.qty")}</th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.sku}>
                  <td className="min-w-56"><span className="text-xs text-navy/50">{r.brand}</span><br /><span className="font-medium">{r.product}</span></td>
                  <td>{r.variant === "Default" ? "" : r.variant}</td>
                  <td className="whitespace-nowrap text-xs text-navy/60">{r.sku}</td>
                  <td><StockPill status={r.status} /></td>
                  <td className="tnum text-right">{r.on_hand ?? "–"}</td>
                  <td className="whitespace-nowrap text-xs">{r.due_qty > 0 ? `${r.due_qty}${r.due ? ` · ${r.due}` : ""}` : r.due && r.status === "due_in" ? r.due : ""}</td>
                  <td className="tnum text-right font-semibold">{r.price_pence === null ? t("catalog.poa") : money(r.price_pence)}</td>
                  <td className="tnum text-right text-navy/50">{money(r.rrp_pence)}</td>
                  <td>
                    <input type="number" min={0} step={r.min_qty > 1 ? r.min_qty : 1} value={qty[r.sku] ?? ""} disabled={!tradeOrderable(r.status) || r.price_pence === null}
                      onChange={(e) => setQty((s) => ({ ...s, [r.sku]: Math.max(0, Number(e.target.value) || 0) }))}
                      className="input w-20! py-1! text-center disabled:bg-foam" aria-label={`Quantity ${r.sku}`} />
                    {r.min_qty > 1 && <span className="block text-[11px] text-navy/50">{t("catalog.min", { n: r.min_qty })}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!shown.length && <p className="py-10 text-center text-navy/50">{t("catalog.nothing")}</p>}
        </div>
      </div>
      <aside className="card h-fit space-y-4 p-6 2xl:sticky 2xl:top-36 max-2xl:fixed max-2xl:bottom-4 max-2xl:right-4 max-2xl:z-20 max-2xl:w-80 max-2xl:max-h-[70vh] max-2xl:overflow-y-auto max-2xl:shadow-2xl">
        <h2 className="text-lg font-bold">{t("catalog.yourOrder")}</h2>
        {picked.length ? (
          <ul className="space-y-2 text-sm">{picked.map((r) => (
            <li key={r.sku} className="flex justify-between gap-3"><span>{qty[r.sku]} × {r.product}{r.variant !== "Default" && ` ${r.variant}`}{(r.status === "due_in" || r.status === "special_order") && <em className="block text-xs text-ocean">{t("catalog.backOrder")}</em>}</span><span className="tnum">{money((r.price_pence ?? 0) * qty[r.sku])}</span></li>
          ))}</ul>
        ) : <p className="text-sm text-navy/50">{t("catalog.buildHint")}</p>}
        <dl className="space-y-1 border-t border-line pt-3 text-sm">
          <div className="flex justify-between"><dt>{t("catalog.subtotalExVat")}</dt><dd className="tnum">{money(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{t("catalog.vat")}</dt><dd className="tnum">{money(Math.round(subtotal * 0.2))}</dd></div>
          <div className="flex justify-between font-bold"><dt>{t("catalog.total")}</dt><dd className="tnum">{money(subtotal + Math.round(subtotal * 0.2))}</dd></div>
        </dl>
        <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder={t("catalog.reference")} className="input" aria-label={t("catalog.reference")} />
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t("catalog.notes")} rows={2} className="input" aria-label={t("catalog.notes")} />
        {msg?.error && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral">{msg.error}</p>}
        {msg?.ok && <p className="rounded-lg bg-kelp/10 p-3 text-sm text-kelp">{t("catalog.sent", { n: msg.ok })} <Link href="/trade/orders" className="underline">{t("common.viewOrders")}</Link></p>}
        <button onClick={submit} disabled={!picked.length || pending} className="btn btn-primary w-full">{pending ? t("catalog.sending") : t("catalog.place")}</button>
        <p className="text-xs text-navy/50">{t("catalog.deliveryNote")}</p>
      </aside>
    </div>
  );
}
