import "server-only";
import { redirect } from "next/navigation";
import { supabaseAdmin, supabaseServer } from "./supabase";

export async function currentUser() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  return user;
}

export async function requireStaff(next?: string) {
  const user = await currentUser();
  if (!user) redirect(next ? `/admin/login?next=${encodeURIComponent(next)}` : "/admin/login");
  const { data: staff } = await supabaseAdmin().from("staff").select("*").eq("user_id", user.id).maybeSingle();
  if (!staff) redirect("/admin/login?error=not-staff");
  return { user, staff: staff as { user_id: string; full_name: string | null; role: "admin" | "staff" } };
}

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
