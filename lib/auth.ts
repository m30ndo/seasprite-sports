import "server-only";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { canSee, homeFor, isExpired, type Role, type Section } from "./access";
import { supabaseAdmin, supabaseServer } from "./supabase";

export async function currentUser() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  return user;
}

export type Staff = { user_id: string; full_name: string | null; role: Role; sections: string[]; active: boolean; expires_at: string | null };

/** Signed-in back-office login (any role), or redirect to the staff sign-in. */
export async function requireStaff(next?: string) {
  const user = await currentUser();
  if (!user) redirect(next ? `/admin/login?next=${encodeURIComponent(next)}` : "/admin/login");
  const { data } = await supabaseAdmin().from("staff").select("*").eq("user_id", user.id).maybeSingle();
  if (!data) redirect("/admin/login?error=not-staff");
  const staff = data as Staff;
  if (isExpired(staff)) redirect("/admin/login?error=expired");
  return { user, staff };
}

type Need = Section | "team" | (Section | "team")[];
const allowed = (staff: Staff, need: Need) => (Array.isArray(need) ? need : [need]).some((s) => canSee(staff, s));

/** For pages: this login must be allowed to see the section (any of them, if a list), or they're sent somewhere they can. */
export async function requireSection(section: Need, next?: string) {
  const res = await requireStaff(next);
  if (!allowed(res.staff, section)) redirect(homeFor(res.staff));
  return res;
}

/** For anything that changes data: the login needs the section and must not be a look-only demo. */
export async function requireEdit(section: Need) {
  const res = await requireSection(section);
  if (res.staff.role === "demo") {
    // Demo logins can press buttons but nothing is saved: send them back to the page they were on.
    const from = (await headers()).get("referer");
    let back = "/admin";
    try { if (from) back = new URL(from).pathname; } catch {}
    redirect(back.startsWith("/") && !back.startsWith("//") ? back : "/admin");
  }
  return res;
}

export const requireSuperAdmin = () => requireEdit("team");

export type TradeAccount = {
  id: string; company_name: string; contact_name: string | null; email: string; phone: string | null; website: string | null;
  vat_number: string | null; address: Record<string, string>; price_tier: "trade" | "dealer"; extra_discount_pct: number;
  payment_terms: "proforma" | "net30" | "card"; status: "pending" | "approved" | "suspended" | "rejected";
  all_catalogs: boolean; notes: string | null; created_at: string; approved_at: string | null;
};

export async function tradeAccountFor(userId: string) {
  const { data } = await supabaseAdmin().from("trade_users").select("account:trade_accounts(*)").eq("user_id", userId).maybeSingle();
  return (data?.account as unknown as TradeAccount) ?? null;
}

/** Signed-in trade user with an approved account, or redirect. */
export async function requireTrade() {
  const user = await currentUser();
  if (!user) redirect("/signin?next=/trade");
  const account = await tradeAccountFor(user.id);
  if (!account) redirect("/trade/apply");
  return { user, account };
}
