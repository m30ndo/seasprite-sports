import Link from "next/link";
import { requireSection } from "@/lib/auth";
import { date, dateTime } from "@/lib/format";
import { isExpired, roleLabel, SECTIONS } from "@/lib/access";
import { AdminTitle, Avatar, TableCard } from "@/components/admin-ui";
import { Plus, ShieldCheck } from "lucide-react";
import { listLogins } from "./data";

export const metadata = { title: "Team logins" };

const TONE: Record<string, string> = { super_admin: "bg-navy text-white", admin: "bg-ocean/10 text-ocean", demo: "bg-sun/20 text-sun-ink" };

export default async function Team({ searchParams }: { searchParams: Promise<{ removed?: string }> }) {
  const { user } = await requireSection("team");
  const { removed } = await searchParams;
  const logins = await listLogins();
  return (
    <>
      <AdminTitle title="Team logins" icon={<ShieldCheck className="size-6" aria-hidden />} sub="Who can sign in to the back office and HQ app, and which bits they can use.">
        <Link href="/admin/team/new" className="btn btn-primary"><Plus className="size-4" aria-hidden />Add login</Link>
      </AdminTitle>
      {removed && <p className="mb-4 rounded-lg bg-kelp/10 p-3 text-sm text-kelp">Login removed.</p>}
      <TableCard>
        <table className="table">
          <thead><tr><th>Person</th><th>Kind</th><th>Can use</th><th>Status</th><th>Last signed in</th></tr></thead>
          <tbody>{logins.map((l) => {
            const off = isExpired(l);
            const secs = l.role === "super_admin" ? null : SECTIONS.filter((s) => l.sections.includes(s.key)).map((s) => s.label);
            return (
              <tr key={l.user_id}>
                <td><Link href={`/admin/team/${l.user_id}`} className="group flex items-center gap-3"><Avatar name={l.full_name || l.email} tone={l.role === "super_admin" ? "navy" : l.role === "demo" ? "sun" : "ocean"} /><span className="min-w-0"><span className="block font-semibold group-hover:text-ocean">{l.full_name || l.email}{l.user_id === user.id && <span className="ml-2 text-xs font-normal text-navy/60">(you)</span>}</span><span className="block truncate text-xs text-navy/70">{l.email}</span></span></Link></td>
                <td><span className={`pill ${TONE[l.role] ?? ""}`}>{roleLabel(l.role)}</span>{l.role === "demo" && <span className="ml-1 text-xs text-navy/60">look only</span>}</td>
                <td className="text-sm">{secs === null ? <span className="pill bg-ocean/10 text-ocean">Everything</span> : <span className="flex max-w-md flex-wrap gap-1">{secs.map((s) => <span key={s} className="pill bg-foam">{s}</span>)}</span>}</td>
                <td className="text-sm whitespace-nowrap">{off ? <span className="pill bg-coral/10 text-coral">{l.active ? "Ran out" : "Switched off"}</span> : <span className="pill bg-kelp/15 text-kelp">Working</span>}{!off && l.expires_at && <span className="block text-xs text-navy/60">until {date(l.expires_at)}</span>}</td>
                <td className="text-sm whitespace-nowrap">{l.last_sign_in_at ? dateTime(l.last_sign_in_at) : <span className="text-navy/60">Never</span>}</td>
              </tr>
            );
          })}</tbody>
        </table>
      </TableCard>
    </>
  );
}
