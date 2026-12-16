"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, PanelTop, Boxes, Building2, Calculator, Clapperboard, LayoutDashboard, Package, Smartphone, Receipt, Settings, ShieldCheck, Users } from "lucide-react";

const GROUPS: { label: string; items: [string, string, React.ComponentType<{ className?: string }>][] }[] = [
  { label: "Sell", items: [["/admin", "Overview", LayoutDashboard], ["/admin/orders", "Orders", Receipt], ["/admin/customers", "Customers", Users]] },
  { label: "Catalogue", items: [["/admin/stock", "Stock", Boxes], ["/admin/products", "Products", Package], ["/admin/catalogs", "Catalogues", BookOpenText]] },
  { label: "Website", items: [["/admin/homepage", "Home page", Clapperboard], ["/admin/headers", "Page headers", PanelTop]] },
  { label: "Trade", items: [["/admin/trade", "Trade accounts", Building2]] },
  { label: "Business", items: [["/admin/xero", "Xero", Calculator], ["/admin/settings", "Settings", Settings], ["/admin/team", "Team logins", ShieldCheck], ["/hq", "HQ phone app", Smartphone]] },
];

/** `allowed` lists the links this login may open (the layout works it out from their role and sections). */
export function AdminNav({ allowed }: { allowed: string[] }) {
  const path = usePathname();
  const groups = GROUPS.map((g) => ({ ...g, items: g.items.filter(([href]) => allowed.includes(href)) })).filter((g) => g.items.length);
  const on = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:mt-8 lg:flex-col lg:gap-6">
      {groups.map((g) => (
        <div key={g.label} className="flex gap-1 lg:flex-col">
          <p className="hidden px-3 pb-1 text-[11px] font-semibold uppercase tracking-[.14em] text-white/35 lg:block">{g.label}</p>
          {g.items.map(([href, label, Icon]) => (
            <Link key={href} href={href} aria-current={on(href) ? "page" : undefined}
              className={`group relative flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition ${on(href) ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"}`}>
              {on(href) && <span className="absolute inset-y-2 left-0 hidden w-1 rounded-full bg-sun lg:block" aria-hidden />}
              <Icon className={`size-[18px] ${on(href) ? "text-sun" : "text-white/45 group-hover:text-white/80"}`} />
              {label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
