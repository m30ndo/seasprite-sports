import Link from "next/link";
import { currentUser, tradeAccountFor } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { tradeCatalog } from "@/lib/trade";
import { date, money } from "@/lib/format";
import { PageTitle } from "@/components/ui";
import { AuthForm } from "@/components/auth-form";
import { getT } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/translate";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const t = await getT(); return { title: t("trade.portal") }; }

export default async function TradeHome() {
  const user = await currentUser();
  const t = await getT();
  if (!user) return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2">
      <div>
        <p className="eyebrow text-ocean">{t("trade.eyebrow")}</p>
        <h1 className="display mt-2 text-5xl">{t("trade.pitchTitle")}</h1>
        <ul className="mt-6 space-y-3 text-navy/80">
          <li>{t("trade.pitch1")}</li>
          <li>{t("trade.pitch2")}</li>
          <li>{t("trade.pitch3")}</li>
          <li>{t("trade.pitch4")}</li>
        </ul>
        <Link href="/trade/apply" className="btn btn-primary mt-8">{t("trade.applyAccount")}</Link>
      </div>
      <AuthForm next="/trade" title={t("auth.tradeSignIn")} />
    </div>
  );
  const account = await tradeAccountFor(user.id);
  if (!account) return (
    <div className="mx-auto max-w-2xl px-5 py-20 text-center">
      <h1 className="display text-4xl">{t("trade.noAccount")}</h1>
      <p className="mt-4 text-navy/70">{t("trade.noAccountText", { email: user.email })}</p>
      <Link href="/trade/apply" className="btn btn-primary mt-8">{t("trade.applyTrade")}</Link>
    </div>
  );
  if (account.status !== "approved") return (
    <div className="mx-auto max-w-2xl px-5 py-20 text-center">
      <p className="eyebrow text-ocean">{account.company_name}</p>
      <h1 className="display mt-2 text-4xl">{account.status === "pending" ? t("trade.received") : t("trade.onHold")}</h1>
      <p className="mt-4 text-navy/70">{account.status === "pending" ? t("trade.receivedText") : t("trade.onHoldText")}</p>
    </div>
  );
  const [catalog, { data: orders }] = await Promise.all([
    tradeCatalog(account),
    supabaseAdmin().from("orders").select("id, number, status, total_pence, created_at, customer_ref").eq("account_id", account.id).order("created_at", { ascending: false }).limit(5),
  ]);
  const inStock = catalog.filter((r) => r.status === "in_stock" || r.status === "low_stock").length;
  const due = catalog.filter((r) => r.due_qty > 0).length;
  const brands = [...new Set(catalog.map((r) => r.brand))];
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle eyebrow={t("trade.portal")} title={account.company_name}>
        <div className="flex gap-2"><Link href="/trade/catalog" className="btn btn-primary">{t("trade.priceList")}</Link><Link href="/trade/api" className="btn btn-ghost">{t("trade.apiFeeds")}</Link></div>
      </PageTitle>
      <div className="grid gap-4 md:grid-cols-4">
        {[[t("trade.statLines"), catalog.length], [t("trade.statInStock"), inStock], [t("trade.statDue"), due], [t("trade.statTier"), account.price_tier === "dealer" ? t("trade.dealer") : t("trade.standard")]].map(([k, v]) => (
          <div key={k} className="card p-5"><p className="text-sm text-navy/60">{k}</p><p className="tnum mt-1 text-3xl font-bold">{v}</p></div>
        ))}
      </div>
      <p className="mt-4 text-sm text-navy/60">{t("trade.brands", { list: brands.join(", ") })}{Number(account.extra_discount_pct) > 0 && ` · ${t("trade.extraDiscount", { n: account.extra_discount_pct })}`} · {t("trade.terms", { terms: account.payment_terms === "net30" ? t("trade.termsNet30") : account.payment_terms === "card" ? t("trade.termsCard") : t("trade.termsProforma") })}</p>
      <div className="mt-10 flex items-end justify-between"><h2 className="text-lg font-bold">{t("trade.recentOrders")}</h2><Link href="/trade/orders" className="text-sm font-semibold text-ocean">{t("trade.allOrders")}</Link></div>
      <table className="table card mt-3">
        <thead><tr><th>{t("common.order")}</th><th>{t("trade.yourRef")}</th><th>{t("common.date")}</th><th>{t("common.status")}</th><th className="text-right">{t("trade.totalIncVat")}</th></tr></thead>
        <tbody>{orders?.length ? orders.map((o) => (
          <tr key={o.id}><td>#{o.number}</td><td>{o.customer_ref ?? "–"}</td><td>{date(o.created_at)}</td><td>{t(`orderStatus.${o.status}` as MessageKey)}</td><td className="tnum text-right">{money(o.total_pence)}</td></tr>
        )) : <tr><td colSpan={5} className="py-8 text-center text-navy/50">{t("common.noOrders")}</td></tr>}</tbody>
      </table>
    </div>
  );
}
