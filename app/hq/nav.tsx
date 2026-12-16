"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { m } from "motion/react";
import { Boxes, House, PoundSterling, Receipt } from "lucide-react";

const TABS = [["/hq", "Home", House], ["/hq/stock", "Stock", Boxes], ["/hq/orders", "Orders", Receipt], ["/hq/money", "Money", PoundSterling]] as const;

/** Floating glass tab bar; the glowing highlight glides to the tab you tap. */
export function HqNav({ toDo }: { toDo: number }) {
  const path = usePathname();
  return (
    <nav aria-label="HQ" className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(env(safe-area-inset-bottom)+.75rem)]">
      <ul className="hq-tabbar mx-auto grid max-w-md grid-cols-4 p-1.5">
        {TABS.map(([href, label, Icon]) => {
          const on = href === "/hq" ? path === "/hq" : path.startsWith(href);
          return (
            <li key={href} className="relative">
              <Link href={href} aria-current={on ? "page" : undefined} className={`relative z-10 flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[20px] text-[11px] font-bold tracking-wide transition-colors active:scale-95 ${on ? "text-[#020c18]" : "text-white/60 hover:text-white"}`}>
                {on && <m.span layoutId="hq-tab" className="absolute inset-0 -z-10 rounded-[20px] bg-[linear-gradient(135deg,#3ad1e0,#05b1c5)] shadow-[0_8px_30px_-6px_rgba(5,177,197,.8)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <Icon className="size-[22px]" strokeWidth={on ? 2.4 : 2} aria-hidden />
                {label}
                {href === "/hq/orders" && toDo > 0 && <span className="tnum absolute top-1 left-1/2 ml-2.5 grid min-w-5 place-items-center rounded-full bg-coral px-1 text-[10px] font-bold text-white ring-2 ring-[#071a2e]">{toDo}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
