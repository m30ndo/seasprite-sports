import { STATUS_LABEL, STATUS_TONE, type StockStatus } from "@/lib/stock";

export function StockPill({ status, children }: { status: StockStatus; children?: React.ReactNode }) {
  return <span className={`pill ${STATUS_TONE[status]}`}>{children ?? STATUS_LABEL[status]}</span>;
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`wordmark text-ocean ${className}`} aria-label="Seasprite">
      Seasprite
    </span>
  );
}

export function PageTitle({ title, eyebrow, children }: { title: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow text-ocean">{eyebrow}</p>}
        <h1 className="display mt-1 text-3xl md:text-4xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="card px-6 py-12 text-center text-navy/60">{children}</div>;
}
