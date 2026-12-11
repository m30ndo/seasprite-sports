"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";
import { getT } from "@/lib/i18n/server";

const safeNext = (n: unknown) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/account");

export async function signIn(_: unknown, fd: FormData) {
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword({ email: String(fd.get("email")), password: String(fd.get("password")) });
  if (error) return { error: (await getT())("errors.badLogin") };
  redirect(safeNext(fd.get("next")));
}

export async function signUp(_: unknown, fd: FormData) {
  const sb = await supabaseServer();
  const password = String(fd.get("password"));
  if (password.length < 8) return { error: (await getT())("errors.shortPassword") };
  const { data, error } = await sb.auth.signUp({ email: String(fd.get("email")), password, options: { data: { full_name: String(fd.get("full_name") ?? "") } } });
  if (error) return { error: error.message };
  if (!data.session) return { ok: (await getT())("errors.checkEmail") };
  redirect(safeNext(fd.get("next")));
}

export async function signOut() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect("/");
}
