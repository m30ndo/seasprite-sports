import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { Wordmark } from "@/components/ui";
import { AdminNav } from "@/components/admin-nav";
import { signOut } from "@/app/auth/actions";
import { Eye, ExternalLink, LogOut } from "lucide-react";
import { canSee, roleLabel, sectionForPath } from "@/lib/access";

export const dynamic = "force-dynamic";

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const { user, staff } = await requireStaff();
  const name = staff.full_name || user.email || "";
  const links = ["/admin", "/admin/orders", "/admin/customers", "/admin/stock", "/admin/products", "/admin/catalogs", "/admin/homepage",
    "/admin/headers", "/admin/trade", "/admin/xero", "/admin/settings", "/admin/team", "/hq"];
  const allowed = links.filter((href) => { const s = sectionForPath(href); return !s || canSee(staff, s); });
  const demo = staff.role === "demo";
  const initials = name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return (
    <div className="admin min-h-dvh bg-foam text-[15px] lg:grid lg:grid-cols-[252px_1fr]">
      <aside className="relative flex items-center gap-4 overflow-hidden bg-deep px-4 py-3 text-white lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:px-4 lg:py-6">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent_40%)]" aria-hidden />
        <Link href="/admin" className="relative flex items-baseline gap-2 px-2 text-xl"><Wordmark className="text-white!" /><span className="rounded-md bg-sun px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy">HQ</span></Link>
        <div className="relative min-w-0 flex-1 lg:flex-none"><AdminNav allowed={allowed} /></div>
        <div className="relative hidden lg:mt-auto lg:block">
          <Link href="/" className="mb-3 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/65 hover:bg-white/5 hover:text-white"><ExternalLink className="size-4" aria-hidden />View shop</Link>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ocean text-xs font-bold">{initials}</span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{staff.full_name || "Staff"}</p><p className="truncate text-xs text-white/50">{roleLabel(staff.role)} · {user.email}</p></div>
            <form action={signOut}><button className="grid size-8 cursor-pointer place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out"><LogOut className="size-4" /></button></form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 px-5 py-8 lg:px-10 lg:py-10"><div className="mx-auto max-w-[1400px]">
        {demo && (
          <p className="mb-6 flex items-center gap-3 rounded-2xl border border-sun/40 bg-sun/15 px-4 py-3 text-sm text-navy">
            <Eye className="size-5 shrink-0 text-sun-ink" aria-hidden />
            <span><b>Demo login.</b> Have a look around. Nothing you change here is saved.{staff.expires_at && <> This login stops working on {new Date(staff.expires_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.</>}</span>
          </p>
        )}
        {children}
      </div></div>
    </div>
  );
}
