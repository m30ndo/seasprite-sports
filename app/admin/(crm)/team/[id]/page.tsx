import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSection } from "@/lib/auth";
import { dateTime } from "@/lib/format";
import { roleLabel } from "@/lib/access";
import { AdminTitle } from "@/components/admin-ui";
import { ArrowLeft, Trash2, UserCog } from "lucide-react";
import { removeLogin, setLoginPassword, updateLogin } from "@/app/admin/team-actions";
import { LoginForm, PasswordForm } from "../login-form";
import { getLogin } from "../data";

export const metadata = { title: "Edit login" };

const ERR: Record<string, string> = { self: "You can't remove your own login.", last: "This is the only super admin left, so it can't be removed." };

export default async function EditLogin({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ added?: string; error?: string }> }) {
  const { user } = await requireSection("team");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const login = await getLogin(id);
  if (!login) notFound();
  const self = id === user.id;
  return (
    <div className="max-w-4xl">
      <Link href="/admin/team" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy/70 hover:text-ocean"><ArrowLeft className="size-4" aria-hidden />Team logins</Link>
      <AdminTitle title={login.full_name || login.email} icon={<UserCog className="size-6" aria-hidden />}
        sub={<>{roleLabel(login.role)} · {login.last_sign_in_at ? `last signed in ${dateTime(login.last_sign_in_at)}` : "hasn't signed in yet"}</>} />
      {sp.added && <p className="mb-6 rounded-lg bg-kelp/10 p-3 text-sm text-kelp">Login created. Send them the sign-in page (<b>/admin/login</b>), their email and the password you set.</p>}
      {sp.error && ERR[sp.error] && <p className="mb-6 rounded-lg bg-coral/10 p-3 text-sm text-coral">{ERR[sp.error]}</p>}
      <LoginForm action={updateLogin.bind(null, id)} isSelf={self}
        initial={{ full_name: login.full_name, email: login.email, role: login.role, sections: login.sections, active: login.active, expires_at: login.expires_at }} />
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <PasswordForm action={setLoginPassword.bind(null, id)} />
        {!self && (
          <form action={removeLogin.bind(null, id)} className="card space-y-3 p-6">
            <h2 className="font-bold">Remove this login</h2>
            <p className="text-sm text-navy/70">They won&rsquo;t be able to sign in to the back office or HQ app any more. Orders and notes they made stay.</p>
            <details className="group">
              <summary className="btn btn-ghost list-none text-coral [&::-webkit-details-marker]:hidden"><Trash2 className="size-4" aria-hidden />Remove login</summary>
              <div className="mt-3 flex items-center gap-3"><span className="text-sm font-semibold">Sure?</span><button className="btn btn-sm bg-coral text-white hover:bg-navy">Yes, remove</button></div>
            </details>
          </form>
        )}
      </div>
    </div>
  );
}
