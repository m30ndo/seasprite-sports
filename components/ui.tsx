import { LOGO_PATH, LOGO_VIEWBOX } from "./logo-path";
export { StockPill } from "./stock-pill";

export function Wordmark({ className = "", title = "Seasprite" }: { className?: string; title?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} role="img" aria-label={title} className={`inline-block h-[0.8em] w-auto align-middle text-ocean ${className}`}>
      <path fill="currentColor" fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}

export function PageTitle({ title, eyebrow, children }: { title: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <div className="page-title mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
      <div>
        {eyebrow && <p className="eyebrow text-ocean">{eyebrow}</p>}
        <h1 className="display mt-2 text-4xl [text-wrap:balance] md:text-6xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-[22px] border border-dashed border-line bg-foam/60 px-6 py-16 text-center text-navy/72">{children}</div>;
}

const ORDER_TONE: Record<string, string> = {
  pending_payment: "bg-sun/20 text-sun-ink", paid: "bg-kelp/15 text-kelp", submitted: "bg-ocean/10 text-ocean",
  confirmed: "bg-ocean/10 text-ocean", picking: "bg-sun/20 text-sun-ink", shipped: "bg-kelp/15 text-kelp",
  completed: "bg-kelp/15 text-kelp", cancelled: "bg-navy/5 text-navy/70", refunded: "bg-coral/10 text-coral",
};
/** Order status as a coloured pill. Pass the translated label. */
export function OrderPill({ status, label }: { status: string; label: string }) {
  return <span className={`pill ${ORDER_TONE[status] ?? "bg-navy/5 text-navy/70"}`}>{label}</span>;
}

/** Number tile used on trade and admin overviews. */
export function Stat({ label, value, icon, tone = "light", hint }: { label: string; value: React.ReactNode; icon?: React.ReactNode; tone?: "light" | "dark" | "accent"; hint?: React.ReactNode }) {
  const cls = tone === "dark" ? "bg-deep text-white border-transparent" : tone === "accent" ? "bg-[#004f9f] text-white border-transparent" : "bg-panel";
  return (
    <div className={`relative overflow-hidden rounded-[20px] border border-line p-5 ${cls}`}>
      <div className="flex items-start justify-between gap-3">
        <p className={`text-sm ${tone === "light" ? "text-navy/72" : "text-white/70"}`}>{label}</p>
        {icon && <span className={`grid size-9 place-items-center rounded-xl ${tone === "light" ? "bg-foam text-ocean" : "bg-white/10 text-sun"}`}>{icon}</span>}
      </div>
      <p className="tnum display mt-3 text-[2rem] normal-case!">{value}</p>
      {hint && <p className={`mt-1 text-xs ${tone === "light" ? "text-navy/70" : "text-white/60"}`}>{hint}</p>}
    </div>
  );
}
