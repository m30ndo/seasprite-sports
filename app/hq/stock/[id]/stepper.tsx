"use client";
import { useState, useTransition } from "react";
import { setStock } from "@/app/admin/actions";
import { Check, Minus, Plus } from "lucide-react";

/** Big-thumb stock counter: tap − / + then Save. Due-in can be edited too. */
export function Stepper({ id, label, onHand, due }: { id: string; label: string; onHand: number; due: number }) {
  const [n, setN] = useState(onHand);
  const [d, setD] = useState(due);
  const [saved, setSaved] = useState({ n: onHand, d: due });
  const [pending, start] = useTransition();
  const dirty = n !== saved.n || d !== saved.d;
  const save = () => start(async () => {
    const fd = new FormData(); fd.set("on_hand", String(n)); fd.set("due", String(d));
    await setStock(id, fd); setSaved({ n, d });
  });
  const btn = "grid size-12 place-items-center rounded-2xl bg-white/[.08] text-white ring-1 ring-white/10 transition active:scale-90 active:bg-white/15 disabled:opacity-30";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2" role="group" aria-label={`On hand, ${label}`}>
        <button type="button" className={btn} onClick={() => setN((x) => Math.max(0, x - 1))} disabled={n <= 0} aria-label="One less"><Minus className="size-5" aria-hidden /></button>
        <output key={n} className={`hq-pop display tnum w-12 text-center text-3xl ${n <= 0 ? "text-coral" : n <= 2 ? "text-sun-ink" : ""}`} aria-live="polite">{n}</output>
        <button type="button" className={btn} onClick={() => setN((x) => x + 1)} aria-label="One more"><Plus className="size-5" aria-hidden /></button>
      </div>
      <label className="flex items-center gap-2 text-xs font-semibold text-white/55">Due
        <input type="number" inputMode="numeric" min={0} value={d} onChange={(e) => setD(Math.max(0, Number(e.target.value) || 0))} className="h-12 w-16 rounded-2xl bg-white/[.08] text-center text-base font-bold text-white ring-1 ring-white/10 outline-none focus:ring-2 focus:ring-surf" aria-label={`Due in, ${label}`} />
      </label>
      <button type="button" onClick={save} disabled={!dirty || pending} className={`ml-auto h-12 rounded-2xl px-5 text-sm font-bold transition ${dirty ? "bg-[linear-gradient(135deg,#3ad1e0,#05b1c5)] text-[#020c18] shadow-[0_12px_30px_-12px_rgba(5,177,197,.8)]" : "bg-kelp/12 text-kelp"} disabled:cursor-default`}>
        {pending ? "Saving…" : dirty ? "Save" : <span className="flex items-center gap-1"><Check className="size-4" aria-hidden />Saved</span>}
      </button>
    </div>
  );
}
