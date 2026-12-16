import Link from "next/link";
import { requireSection } from "@/lib/auth";
import { AdminTitle } from "@/components/admin-ui";
import { ArrowLeft, UserPlus } from "lucide-react";
import { createLogin } from "@/app/admin/team-actions";
import { LoginForm } from "../login-form";

export const metadata = { title: "Add login" };

export default async function NewLogin() {
  await requireSection("team");
  return (
    <div className="max-w-4xl">
      <Link href="/admin/team" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy/70 hover:text-ocean"><ArrowLeft className="size-4" aria-hidden />Team logins</Link>
      <AdminTitle title="Add login" icon={<UserPlus className="size-6" aria-hidden />} sub="They can sign in straight away at /admin/login with this email and password." />
      <LoginForm action={createLogin} isNew />
    </div>
  );
}
