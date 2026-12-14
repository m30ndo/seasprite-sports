"use client";
import { useActionState } from "react";
import { importStockCsv } from "@/app/admin/actions";
import { FileSpreadsheet } from "lucide-react";

export function ImportForm() {
  const [state, action, pending] = useActionState(importStockCsv, null);
  const s = state as { ok?: string; error?: string } | null;
  return (
    <details className="group card mb-4 px-5 py-4">
      <summary className="flex cursor-pointer list-none items-center gap-3 font-semibold [&::-webkit-details-marker]:hidden"><span className="grid size-8 place-items-center rounded-lg bg-kelp/15 text-kelp"><FileSpreadsheet className="size-4" aria-hidden /></span>Bulk update from a spreadsheet<span className="text-sm font-normal text-navy/70">Export, edit in Excel, import.</span></summary>
      <form action={action} className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <input type="file" name="file" accept=".csv,text/csv" required />
        <button disabled={pending} className="btn btn-primary btn-sm">{pending ? "Importing…" : "Import"}</button>
        <span className="text-navy/70">Columns: <code>sku</code>, plus any of <code>on_hand</code>, <code>due_quantity</code>, <code>due_note</code>, <code>trade_price</code>, <code>dealer_price</code>, <code>rrp</code>. Tip: export, edit in Excel, import.</span>
      </form>
      {s?.ok && <p className="mt-2 text-sm text-kelp">{s.ok}</p>}
      {s?.error && <p className="mt-2 text-sm text-coral">{s.error}</p>}
    </details>
  );
}
