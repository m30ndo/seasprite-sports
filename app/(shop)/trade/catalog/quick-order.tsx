"use client";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import type { TradeRow } from "@/lib/trade";
import { money } from "@/lib/format";
import { StockPill } from "@/components/ui";
import { tradeOrderable } from "@/lib/stock";
import { placeTradeOrder } from "../actions";
import { useT } from "@/lib/i18n/client";
import { ChevronUp, Download, Search } from "lucide-react";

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
  const [open, setOpen] = useState(false);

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
    <div>
      <div className="min-w-0">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
          <div>
            <p className="eyebrow text-ocean">{t("catalog.pricesExVat", { company, tier: tier === "dealer" ? t("trade.dealer") : t("trade.standard") })}</p>
            <h1 className="display mt-2 text-4xl md:text-6xl">{t("catalog.heading")}</h1>
          </div>
          <a href="/trade/catalog/export" className="btn btn-ghost btn-sm"><Download className="size-4" aria-hidden />{t("catalog.csv")}</a>
        </div>
        <div className="sticky top-[calc(var(--hdr)+.5rem)] z-10 flex flex-wrap items-center gap-2.5 rounded-2xl border border-line bg-panel/90 p-2.5 shadow-[0_12px_30px_-18px_rgba(3,32,62,.35)] backdrop-blur-xl">
          <div className="relative min-w-56 flex-1 sm:max-w-sm"><Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy/65" aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("catalog.search")} className="input rounded-xl! border-transparent! bg-foam! pl-10! focus:border-ocean!" aria-label={t("catalog.search")} /></div>
          <select value={brand} onChange={(e) => setBrand(e.target.value)} className="input w-auto! cursor-pointer rounded-xl! border-transparent! bg-foam! pr-9! text-sm font-semibold" aria-label={t("catalog.brand")}>
            <option value="">{t("catalog.allBrands")}</option>{brands.map((b) => <option key={b}>{b}</option>)}
          </select>
          <label className="inline-flex cursor-pointer select-none items-center gap-2.5 rounded-xl bg-foam px-3.5 py-2.5 text-sm font-semibold text-navy transition hover:bg-mist has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ocean"><input type="checkbox" className="peer sr-only" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} /><span className="relative h-5 w-9 rounded-full bg-navy/20 transition after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-kelp peer-checked:after:translate-x-4" aria-hidden />{t("catalog.inStockOnly")}</label>
          <span className="ml-auto text-sm text-navy/70 tnum">{shown.length} / {rows.length}</span>
        </div>
        <div className="card mt-2 overflow-x-auto">
          <table className="table">
            <thead><tr><th>{t("catalog.product")}</th><th>{t("catalog.option")}</th><th>{t("catalog.sku")}</th><th>{t("catalog.stock")}</th><th className="text-right">{t("catalog.onHand")}</th><th>{t("catalog.due")}</th><th className="text-right">{t("catalog.yourPrice")}</th><th className="text-right">{t("catalog.rrp")}</th><th>{t("catalog.qty")}</th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.sku}>
                  <td className="min-w-56"><span className="eyebrow text-[10px] text-navy/65">{r.brand}</span><br /><span className="font-semibold">{r.product}</span></td>
                  <td>{r.variant === "Default" ? "" : r.variant}</td>
                  <td className="whitespace-nowrap text-xs text-navy/72">{r.sku}</td>
                  <td><StockPill status={r.status} /></td>
                  <td className="tnum text-right">{r.on_hand ?? "–"}</td>
                  <td className="whitespace-nowrap text-xs">{r.due_qty > 0 ? `${r.due_qty}${r.due ? ` · ${r.due}` : ""}` : r.due && r.status === "due_in" ? r.due : ""}</td>
                  <td className="tnum text-right font-semibold">{r.price_pence === null ? t("catalog.poa") : money(r.price_pence)}</td>
                  <td className="tnum text-right text-navy/70">{money(r.rrp_pence)}</td>
                  <td>
                    <input type="number" min={0} step={r.min_qty > 1 ? r.min_qty : 1} value={qty[r.sku] ?? ""} disabled={!tradeOrderable(r.status) || r.price_pence === null}
                      onChange={(e) => setQty((s) => ({ ...s, [r.sku]: Math.max(0, Number(e.target.value) || 0) }))}
                      className="input w-20! py-1! text-center disabled:bg-foam" aria-label={`Quantity ${r.sku}`} />
                    {r.min_qty > 1 && <span className="block text-[11px] text-navy/70">{t("catalog.min", { n: r.min_qty })}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!shown.length && <p className="py-10 text-center text-navy/70">{t("catalog.nothing")}</p>}
        </div>
      </div>
      <aside className="fixed inset-x-4 bottom-4 z-30 mx-auto max-w-3xl overflow-hidden rounded-[22px] border border-line bg-panel shadow-[0_30px_80px_-20px_rgba(3,32,62,.45)]">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} data-theme="dark" className="flex w-full cursor-pointer items-center gap-4 bg-[#03203e] px-5 py-3.5 text-left text-ink">
          <span className="grid size-10 place-items-center rounded-full bg-sun font-bold text-navy tnum">{picked.reduce((n, r) => n + qty[r.sku], 0)}</span>
          <span className="flex-1"><span className="block font-bold">{t("catalog.yourOrder")}</span><span className="text-xs text-ink/72">{picked.length ? `${picked.length} × SKU` : t("catalog.buildHint")}</span></span>
          <span className="tnum text-lg font-bold">{money(subtotal)}</span>
          <ChevronUp className={`size-5 transition-transform ${open ? "" : "rotate-180"}`} aria-hidden />
        </button>
        <div className={`${open ? "block" : "hidden"} max-h-[60vh] space-y-4 overflow-y-auto p-5`}>
        
        {picked.length ? (
          <ul className="space-y-2 text-sm">{picked.map((r) => (
            <li key={r.sku} className="flex justify-between gap-3"><span>{qty[r.sku]} × {r.product}{r.variant !== "Default" && ` ${r.variant}`}{(r.status === "due_in" || r.status === "special_order") && <em className="block text-xs text-ocean">{t("catalog.backOrder")}</em>}</span><span className="tnum">{money((r.price_pence ?? 0) * qty[r.sku])}</span></li>
          ))}</ul>
        ) : <p className="text-sm text-navy/70">{t("catalog.buildHint")}</p>}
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
        <p className="text-xs text-navy/70">{t("catalog.deliveryNote")}</p>
      </div>
      </aside>
    </div>
  );
}
