"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, House, PoundSterling, Receipt } from "lucide-react";

const TABS = [["/hq", "Home", House], ["/hq/stock", "Stock", Boxes], ["/hq/orders", "Orders", Receipt], ["/hq/money", "Money", PoundSterling]] as const;

export function HqNav({ toDo }: { toDo: number }) {
  const path = usePathname();
  return (
    <nav aria-label="HQ" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {TABS.map(([href, label, Icon]) => {
          const on = href === "/hq" ? path === "/hq" : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={on ? "page" : undefined} className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${on ? "text-ocean" : "text-navy/60"}`}>
                <span className={`grid h-8 w-14 place-items-center rounded-full transition ${on ? "bg-ocean/10" : ""}`}><Icon className="size-[22px]" aria-hidden /></span>
                {label}
                {href === "/hq/orders" && toDo > 0 && <span className="tnum absolute top-1.5 left-1/2 ml-2 grid min-w-5 place-items-center rounded-full bg-coral px-1 text-[10px] text-white">{toDo}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
