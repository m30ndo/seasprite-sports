import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { Wordmark } from "@/components/ui";
import { signOut } from "@/app/auth/actions";

export const dynamic = "force-dynamic";

const NAV = [
  ["/admin", "Overview"], ["/admin/stock", "Stock"], ["/admin/products", "Products"], ["/admin/orders", "Orders"],
  ["/admin/trade", "Trade accounts"], ["/admin/catalogs", "Catalogues"], ["/admin/customers", "Customers"], ["/admin/xero", "Xero"], ["/admin/settings", "Settings"],
];

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const { user, staff } = await requireStaff();
  return (
    <div className="min-h-dvh bg-foam text-[15px] lg:grid lg:grid-cols-[220px_1fr]">
      <aside className="flex items-center gap-4 border-b border-line bg-white px-5 py-4 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:border-b-0 lg:border-r">
        <Link href="/admin" className="text-xl"><Wordmark /><span className="ml-1 text-xs font-semibold text-navy/50">admin</span></Link>
        <nav className="flex gap-1 overflow-x-auto lg:mt-8 lg:flex-col" aria-label="Admin">
          {NAV.map(([href, label]) => <Link key={href} href={href} className="whitespace-nowrap rounded-md px-3 py-2 text-navy/75 hover:bg-foam hover:text-navy">{label}</Link>)}
        </nav>
        <div className="ml-auto text-sm lg:ml-0 lg:mt-auto">
          <p className="hidden truncate text-navy/60 lg:block">{staff.full_name || user.email}</p>
          <Link href="/" className="block text-navy/60 hover:text-navy">View shop</Link>
          <form action={signOut}><button className="text-navy/60 underline underline-offset-4 hover:text-navy">Sign out</button></form>
        </div>
      </aside>
      <div className="min-w-0 px-5 py-8 lg:px-10">{children}</div>
    </div>
  );
}
