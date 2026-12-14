"use client";
import { STATUS_TONE, type StockStatus } from "@/lib/stock";
import { useT } from "@/lib/i18n/client";

const DOT: Record<StockStatus, string> = {
  in_stock: "bg-kelp", low_stock: "bg-sun", due_in: "bg-ocean", special_order: "bg-navy/60", on_request: "bg-navy/40", out_of_stock: "bg-coral",
};

export function StockPill({ status, children }: { status: StockStatus; children?: React.ReactNode }) {
  const t = useT();
  return (
    <span className={`pill gap-1.5 ${STATUS_TONE[status]}`}>
      <span className={`size-1.5 rounded-full ${DOT[status]}`} aria-hidden />
      {children ?? t(`stock.${status}`)}
    </span>
  );
}
