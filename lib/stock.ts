export type StockFields = {
  track_stock: boolean;
  availability: "in_stock" | "out_of_stock" | "special_order" | "on_request";
  stock_on_hand: number;
  stock_due: number;
  due_note: string | null;
  due_date: string | null;
};

export type StockStatus = "in_stock" | "low_stock" | "due_in" | "special_order" | "on_request" | "out_of_stock";

export const LOW_STOCK = 2;

export function stockStatus(v: StockFields): StockStatus {
  if (!v.track_stock) {
    if (v.availability === "out_of_stock" && (v.stock_due > 0 || v.due_note)) return "due_in";
    return v.availability === "out_of_stock" ? "out_of_stock" : v.availability === "in_stock" ? "in_stock" : v.availability;
  }
  if (v.stock_on_hand > LOW_STOCK) return "in_stock";
  if (v.stock_on_hand > 0) return "low_stock";
  if (v.stock_due > 0) return "due_in";
  if (v.availability === "special_order" || v.availability === "on_request") return v.availability;
  return "out_of_stock";
}

export const STATUS_LABEL: Record<StockStatus, string> = {
  in_stock: "In stock",
  low_stock: "Low stock",
  due_in: "Due in",
  special_order: "Special order",
  on_request: "Call to check",
  out_of_stock: "Out of stock",
};

export const STATUS_TONE: Record<StockStatus, string> = {
  in_stock: "bg-kelp/15 text-kelp",
  low_stock: "bg-sun/20 text-[#8a5a00]",
  due_in: "bg-ocean/10 text-ocean",
  special_order: "bg-navy/10 text-navy",
  on_request: "bg-navy/5 text-navy/70",
  out_of_stock: "bg-coral/10 text-coral",
};

/** Retail customers can buy now if it's in stock, or order it as a special order. */
export const retailBuyable = (s: StockStatus) => s === "in_stock" || s === "low_stock" || s === "special_order";
/** Trade accounts can also order items that are due in (back order). */
export const tradeOrderable = (s: StockStatus) => s !== "out_of_stock";

export function dueText(v: StockFields) {
  const parts = [];
  if (v.stock_due > 0) parts.push(`${v.stock_due} due`);
  if (v.due_date) parts.push(new Date(v.due_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }));
  else if (v.due_note) parts.push(v.due_note.toLowerCase().startsWith("due") ? v.due_note : v.due_note);
  return parts.join(" · ");
}
