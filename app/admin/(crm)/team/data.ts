import "server-only";
import { supabaseAdmin } from "@/lib/supabase";
import type { Staff } from "@/lib/auth";

export type Login = Staff & { created_at: string; email: string; last_sign_in_at: string | null };

/** Every back-office login with its email and last sign-in from Supabase Auth. */
export async function listLogins(): Promise<Login[]> {
  const sb = supabaseAdmin();
  const [{ data: staff }, { data: users }] = await Promise.all([
    sb.from("staff").select("*").order("created_at"),
    sb.auth.admin.listUsers({ perPage: 1000 }),
  ]);
  const byId = new Map((users?.users ?? []).map((u) => [u.id, u]));
  return (staff ?? []).map((s) => ({ ...(s as Login), email: byId.get(s.user_id)?.email ?? "", last_sign_in_at: byId.get(s.user_id)?.last_sign_in_at ?? null }));
}

export async function getLogin(id: string): Promise<Login | null> {
  const sb = supabaseAdmin();
  const { data } = await sb.from("staff").select("*").eq("user_id", id).maybeSingle();
  if (!data) return null;
  const { data: u } = await sb.auth.admin.getUserById(id);
  return { ...(data as Login), email: u.user?.email ?? "", last_sign_in_at: u.user?.last_sign_in_at ?? null };
}
