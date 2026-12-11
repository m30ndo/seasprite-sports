"use client";
import { STATUS_TONE, type StockStatus } from "@/lib/stock";
import { useT } from "@/lib/i18n/client";

export function StockPill({ status, children }: { status: StockStatus; children?: React.ReactNode }) {
  const t = useT();
  return <span className={`pill ${STATUS_TONE[status]}`}>{children ?? t(`stock.${status}`)}</span>;
}
