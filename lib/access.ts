/** Who can see which parts of the back office. Shared by middleware, server code and the Team logins screen. */

export type Role = "super_admin" | "admin" | "demo";

export const ROLES: { key: Role; label: string; help: string }[] = [
  { key: "super_admin", label: "Super admin", help: "Everything, including adding and changing logins." },
  { key: "admin", label: "Admin", help: "Can see and change the sections you tick." },
  { key: "demo", label: "Demo", help: "Can look around the sections you tick but can't change anything." },
];

export const roleLabel = (r: string) => ROLES.find((x) => x.key === r)?.label ?? r;

export const SECTIONS = [
  { key: "overview", label: "Overview", help: "Dashboard with sales, stock value and money owed", paths: ["/admin"] },
  { key: "orders", label: "Orders", help: "Shop and trade orders", paths: ["/admin/orders"] },
  { key: "customers", label: "Customers", help: "Customer list", paths: ["/admin/customers"] },
  { key: "stock", label: "Stock", help: "Stock levels, deliveries and imports", paths: ["/admin/stock"] },
  { key: "products", label: "Products", help: "Products, sizes and prices", paths: ["/admin/products"] },
  { key: "catalogs", label: "Catalogues", help: "Trade catalogues", paths: ["/admin/catalogs"] },
  { key: "website", label: "Website", help: "Home page and page headers", paths: ["/admin/homepage", "/admin/headers"] },
  { key: "trade", label: "Trade accounts", help: "Dealers, trade logins and API keys", paths: ["/admin/trade"] },
  { key: "xero", label: "Xero", help: "Accounts sync", paths: ["/admin/xero", "/api/xero"] },
  { key: "settings", label: "Settings", help: "Delivery charges and payments", paths: ["/admin/settings"] },
  { key: "hq", label: "HQ phone app", help: "The phone app (orders, stock, money)", paths: ["/hq"] },
] as const;

export type Section = (typeof SECTIONS)[number]["key"];
export const ALL_SECTIONS = SECTIONS.map((s) => s.key) as Section[];

export type StaffAccess = { role: Role; sections: string[] | null; active: boolean; expires_at: string | null };

export function isExpired(s: Pick<StaffAccess, "active" | "expires_at">) {
  return !s.active || (!!s.expires_at && new Date(s.expires_at).getTime() <= Date.now());
}

export function canSee(s: StaffAccess, section: Section | "team") {
  if (s.role === "super_admin") return true;
  if (section === "team") return false;
  return (s.sections ?? []).includes(section);
}

/** The section a back-office path belongs to, or null for pages everyone signed in may open (e.g. sign in). */
export function sectionForPath(path: string): Section | "team" | null {
  if (path === "/admin/login" || path.startsWith("/admin/login/")) return null;
  if (path === "/admin/team" || path.startsWith("/admin/team/")) return "team";
  const under = (p: string) => (p === "/admin" ? path === "/admin" || path === "/admin/" : path === p || path.startsWith(p + "/"));
  const hit = SECTIONS.find((s) => s.paths.some(under))?.key;
  if (hit) return hit;
  // Any other back-office page is for super admins until it's given a section.
  return path.startsWith("/admin/") || path.startsWith("/hq/") ? "team" : null;
}

/** First place this login may go, for when they open a page they can't see. */
export function homeFor(s: StaffAccess) {
  if (canSee(s, "overview")) return "/admin";
  const first = SECTIONS.find((x) => canSee(s, x.key));
  return first ? first.paths[0] : "/admin/login?error=no-access";
}
