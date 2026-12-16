"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { m } from "motion/react";
import { Boxes, House, PoundSterling, Receipt } from "lucide-react";

const TABS = [["/hq", "Home", House], ["/hq/stock", "Stock", Boxes], ["/hq/orders", "Orders", Receipt], ["/hq/money", "Money", PoundSterling]] as const;

/** Floating glass tab bar; the highlight glides to the tab you tap. */
export function HqNav({ toDo }: { toDo: number }) {
  const path = usePathname();
  return (
    <nav aria-label="HQ" className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(env(safe-area-inset-bottom)+.75rem)]">
      <ul className="hq-tabbar mx-auto grid max-w-md grid-cols-4 p-1.5">
        {TABS.map(([href, label, Icon]) => {
          const on = href === "/hq" ? path === "/hq" : path.startsWith(href);
          return (
            <li key={href} className="relative">
              <Link href={href} aria-current={on ? "page" : undefined} className={`relative z-10 flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[22px] text-[11px] font-bold tracking-wide transition-colors active:scale-95 ${on ? "text-[var(--hq-grad-ink)]" : "text-ink/55 hover:text-ink"}`}>
                {on && <m.span layoutId="hq-tab" className="hq-btn absolute inset-0 -z-10 rounded-[22px]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <Icon className="size-[22px]" strokeWidth={on ? 2.4 : 2} aria-hidden />
                {label}
                {href === "/hq/orders" && toDo > 0 && <span className="tnum absolute top-1 left-1/2 ml-2.5 grid min-w-5 place-items-center rounded-full bg-[#ff5a4e] px-1 text-[10px] font-bold text-white ring-2 ring-[var(--hq-bg)]">{toDo}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
