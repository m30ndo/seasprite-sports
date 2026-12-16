"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { ALL_SECTIONS, ROLES, type Role } from "@/lib/access";

type State = { error?: string; ok?: string } | null;

const str = (v: FormDataEntryValue | null) => String(v ?? "").trim();

function readAccess(fd: FormData) {
  const role = str(fd.get("role")) as Role;
  if (!ROLES.some((r) => r.key === role)) return { error: "Pick what kind of login this is." } as const;
  const sections = role === "super_admin" ? [...ALL_SECTIONS] : fd.getAll("sections").map(String).filter((s) => (ALL_SECTIONS as string[]).includes(s));
  const until = str(fd.get("expires_on"));
  // A date means "works up to the end of that day" (UK time is close enough at midnight UTC+1).
  const expires_at = until ? new Date(`${until}T23:59:59Z`).toISOString() : null;
  return { role, sections, expires_at, full_name: str(fd.get("full_name")) || null } as const;
}

const passwordProblem = (pw: string) => (pw.length < 8 ? "Passwords need at least 8 characters." : null);

/** At least one working super admin must always be left, so nobody gets locked out. */
async function otherSuperAdmins(exceptId: string) {
  const { count } = await supabaseAdmin().from("staff").select("user_id", { count: "exact", head: true })
    .eq("role", "super_admin").eq("active", true).neq("user_id", exceptId);
  return count ?? 0;
}

export async function createLogin(_: State, fd: FormData): Promise<State> {
  const { user: me } = await requireSuperAdmin();
  const access = readAccess(fd);
  if ("error" in access) return { error: access.error };
  const email = str(fd.get("email")).toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!email.includes("@")) return { error: "Enter their email address." };
  const bad = passwordProblem(password);
  if (bad) return { error: bad };
  if (access.role !== "super_admin" && !access.sections.length) return { error: "Tick at least one section they can use." };

  const sb = supabaseAdmin();
  const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: access.full_name ?? "" } });
  if (error || !data.user) {
    const taken = /already|registered|exists/i.test(error?.message ?? "");
    return { error: taken ? "That email already has an account on the site (maybe as a customer). Use a different email for the back-office login." : `Couldn't create the login: ${error?.message ?? "unknown error"}` };
  }
  const { error: staffErr } = await sb.from("staff").insert({ user_id: data.user.id, ...access, active: true, created_by: me.id });
  if (staffErr) {
    await sb.auth.admin.deleteUser(data.user.id);
    return { error: `Couldn't save the login: ${staffErr.message}` };
  }
  revalidatePath("/admin/team");
  redirect(`/admin/team/${data.user.id}?added=1`);
}

export async function updateLogin(id: string, _: State, fd: FormData): Promise<State> {
  const { user: me } = await requireSuperAdmin();
  const access = readAccess(fd);
  if ("error" in access) return { error: access.error };
  const active = fd.get("active") === "on";
  if (access.role !== "super_admin" && !access.sections.length) return { error: "Tick at least one section they can use." };
  const sb = supabaseAdmin();
  const { data: current } = await sb.from("staff").select("role").eq("user_id", id).maybeSingle();
  if (!current) return { error: "That login has gone." };
  if (id === me.id && (access.role !== "super_admin" || !active || access.expires_at))
    return { error: "You can't take super admin away from your own login, switch it off or give it an end date. Ask another super admin." };
  if (current.role === "super_admin" && (access.role !== "super_admin" || !active) && (await otherSuperAdmins(id)) === 0)
    return { error: "This is the only super admin left, so it has to stay one." };
  const { error } = await sb.from("staff").update({ ...access, active }).eq("user_id", id);
  if (error) return { error: error.message };
  if (access.full_name) await sb.auth.admin.updateUserById(id, { user_metadata: { full_name: access.full_name } });
  revalidatePath("/admin/team");
  revalidatePath(`/admin/team/${id}`);
  return { ok: "Saved." };
}

export async function setLoginPassword(id: string, _: State, fd: FormData): Promise<State> {
  await requireSuperAdmin();
  const password = String(fd.get("password") ?? "");
  const bad = passwordProblem(password);
  if (bad) return { error: bad };
  const sb = supabaseAdmin();
  const { data: staff } = await sb.from("staff").select("user_id").eq("user_id", id).maybeSingle();
  if (!staff) return { error: "That login has gone." };
  const { error } = await sb.auth.admin.updateUserById(id, { password });
  if (error) return { error: error.message };
  return { ok: "Password changed. Pass it on to them now: it isn't shown again." };
}

export async function removeLogin(id: string) {
  const { user: me } = await requireSuperAdmin();
  if (id === me.id) redirect(`/admin/team/${id}?error=self`);
  const sb = supabaseAdmin();
  const { data: staff } = await sb.from("staff").select("role").eq("user_id", id).maybeSingle();
  if (!staff) redirect("/admin/team");
  if (staff.role === "super_admin" && (await otherSuperAdmins(id)) === 0) redirect(`/admin/team/${id}?error=last`);
  await sb.from("staff").delete().eq("user_id", id);
  // Delete the sign-in too, unless the same person also shops or trades with that email.
  const [{ count: trade }, { count: cust }, { count: orders }] = await Promise.all([
    sb.from("trade_users").select("user_id", { count: "exact", head: true }).eq("user_id", id),
    sb.from("customers").select("user_id", { count: "exact", head: true }).eq("user_id", id),
    sb.from("orders").select("id", { count: "exact", head: true }).eq("user_id", id),
  ]);
  if (!trade && !cust && !orders) await sb.auth.admin.deleteUser(id);
  revalidatePath("/admin/team");
  redirect("/admin/team?removed=1");
}
