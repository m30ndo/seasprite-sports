import "server-only";
import { supabaseAdmin } from "@/lib/supabase";

const COUNTED = ["paid", "submitted", "confirmed", "picking", "shipped", "completed"];
export const OPEN = ["pending_payment", "paid", "submitted", "confirmed", "picking"];

const londonDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Europe/London" });

/** Sales per day for the last `days` days (London time), shop + trade, ex cancelled/refunded/unpaid. */
export async function salesByDay(days = 14) {
  const since = new Date(Date.now() - days * 86400_000);
  const { data } = await supabaseAdmin().from("orders").select("channel, status, total_pence, created_at").gte("created_at", since.toISOString());
  const out: { day: string; retail: number; trade: number }[] = [];
  for (let i = days - 1; i >= 0; i--) out.push({ day: londonDay(new Date(Date.now() - i * 86400_000)), retail: 0, trade: 0 });
  for (const o of data ?? []) {
    if (!COUNTED.includes(o.status)) continue;
    const d = out.find((x) => x.day === londonDay(new Date(o.created_at)));
    if (d) d[o.channel === "trade" ? "trade" : "retail"] += o.total_pence;
  }
  return out;
}

export type StockRow = { id: string; sku: string; title: string; track_stock: boolean; availability: string; stock_on_hand: number; stock_due: number; due_note: string | null; due_date: string | null; trade_pence: number | null; rrp_pence: number | null; sort: number; product: { id: string; name: string; sort: number; image_url: string | null; brand: { name: string; slug: string; logo_url: string | null; sort: number } | null } };

export async function stockRows() {
  const { data } = await supabaseAdmin().from("variants")
    .select("id, sku, title, track_stock, availability, stock_on_hand, stock_due, due_note, due_date, trade_pence, rrp_pence, sort, product:products!inner(id, name, sort, image_url, brand:brands(name, slug, logo_url, sort))")
    .eq("active", true);
  return (data ?? []) as unknown as StockRow[];
}

export function stockTotals(rows: StockRow[]) {
  const t = rows.filter((v) => v.track_stock);
  return {
    units: t.reduce((n, v) => n + Math.max(0, v.stock_on_hand), 0),
    value: t.reduce((n, v) => n + Math.max(0, v.stock_on_hand) * (v.trade_pence ?? 0), 0),
    rrpExVat: t.reduce((n, v) => n + Math.max(0, v.stock_on_hand) * Math.round((v.rrp_pence ?? 0) / 1.2), 0),
    due: rows.reduce((n, v) => n + v.stock_due, 0),
    low: t.filter((v) => v.stock_on_hand > 0 && v.stock_on_hand <= 2).length,
    out: t.filter((v) => v.stock_on_hand <= 0 && v.stock_due === 0).length,
  };
}

export const gbp = (pence: number, dp = 0) => "£" + (pence / 100).toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp });
