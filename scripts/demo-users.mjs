// Creates demo logins for local testing. Usage: node --env-file=.env.local scripts/demo-users.mjs
import { createClient } from "@supabase/supabase-js";
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

async function user(email, password, full_name) {
  const { data: list } = await sb.auth.admin.listUsers();
  const found = list.users.find((u) => u.email === email);
  if (found) return found.id;
  const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name } });
  if (error) throw error;
  return data.user.id;
}

const staffId = await user("admin@seasprite.test", "seasprite-admin", "Seasprite Admin");
await sb.from("staff").upsert({ user_id: staffId, full_name: "Seasprite Admin", role: "admin" });

const tradeId = await user("shop@example-watersports.test", "seasprite-trade", "Sam Shopkeeper");
let { data: acct } = await sb.from("trade_accounts").select("id").eq("email", "shop@example-watersports.test").maybeSingle();
if (!acct) {
  ({ data: acct } = await sb.from("trade_accounts").insert({
    company_name: "Example Watersports (demo)", contact_name: "Sam Shopkeeper", email: "shop@example-watersports.test", phone: "01234 567890",
    price_tier: "dealer", status: "approved", approved_at: new Date().toISOString(), payment_terms: "net30",
    address: { line1: "1 Harbour Road", city: "Poole", postcode: "BH15 1AA" },
  }).select("id").single());
  await sb.from("trade_users").insert({ user_id: tradeId, account_id: acct.id });
  const { data: cat } = await sb.from("catalogs").select("id").eq("name", "Windsurf hardware").single();
  await sb.from("account_catalogs").insert({ account_id: acct.id, catalog_id: cat.id });
}
console.log("Staff:  admin@seasprite.test / seasprite-admin  → /admin");
console.log("Trade:  shop@example-watersports.test / seasprite-trade  → /trade (dealer tier, 'Windsurf hardware' catalogue)");
