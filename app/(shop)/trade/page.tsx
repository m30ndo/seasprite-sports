import Link from "next/link";
import { currentUser, tradeAccountFor } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { tradeCatalog } from "@/lib/trade";
import { date, money } from "@/lib/format";
import { OrderPill, Stat } from "@/components/ui";
import { ArrowRight, BadgeCheck, Boxes, CalendarClock, Check, Code2, PackageCheck, ScrollText } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { getT } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/translate";
import { getPageHeader } from "@/lib/page-headers";
import { BannerMedia, bannerText } from "@/components/page-banner";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const t = await getT(); return { title: t("trade.portal") }; }

export default async function TradeHome() {
  const user = await currentUser();
  const t = await getT();
  if (!user) {
    const header = await getPageHeader("trade");
    const text = bannerText(header, { eyebrow: t("trade.eyebrow"), heading: t("trade.pitchTitle") });
    return (
      <section data-theme="dark" className="relative isolate overflow-hidden bg-[#03203e] text-ink">
        <BannerMedia h={header} />
        <div className="grid-lines absolute inset-0 -z-10 [mask-image:radial-gradient(70%_80%_at_20%_0%,#000,transparent)]" aria-hidden />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(50%_70%_at_100%_100%,#0a63c4_0,transparent_60%)]" aria-hidden />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
          <div>
            {text.eyebrow && <p className="eyebrow text-sun">{text.eyebrow}</p>}
            <h1 className="display mt-3 text-5xl md:text-6xl [text-wrap:balance]">{text.heading}</h1>
            {text.subtext && <p className="mt-5 max-w-xl whitespace-pre-line text-lg text-ink/85">{text.subtext}</p>}
            <ul className="mt-8 space-y-4 text-ink/85">
              {(["pitch1", "pitch2", "pitch3", "pitch4"] as const).map((k) => (
                <li key={k} className="flex gap-3"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sun text-navy"><Check className="size-3.5" strokeWidth={3} aria-hidden /></span>{t(`trade.${k}`).replace(/^✓\s*/, "")}</li>
              ))}
            </ul>
            <Link href="/trade/apply" className="btn btn-sun mt-10">{t("trade.applyAccount")}<ArrowRight className="size-4" aria-hidden /></Link>
          </div>
          <div className="text-navy"><AuthForm next="/trade" title={t("auth.tradeSignIn")} /></div>
        </div>
      </section>
    );
  }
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
    <>
    <section data-theme="dark" className="relative isolate overflow-hidden bg-[#03203e] text-ink">
      <div className="grid-lines absolute inset-0 -z-10 [mask-image:radial-gradient(70%_90%_at_80%_0%,#000,transparent)]" aria-hidden />
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-5 pb-24 pt-12">
        <div>
          <p className="eyebrow inline-flex items-center gap-2 text-sun"><BadgeCheck className="size-4" aria-hidden />{t("trade.portal")}</p>
          <h1 className="display mt-3 text-4xl md:text-6xl">{account.company_name}</h1>
          <p className="mt-3 text-sm text-ink/72">{t("trade.brands", { list: brands.join(", ") })}{Number(account.extra_discount_pct) > 0 && ` · ${t("trade.extraDiscount", { n: account.extra_discount_pct })}`} · {t("trade.terms", { terms: account.payment_terms === "net30" ? t("trade.termsNet30") : account.payment_terms === "card" ? t("trade.termsCard") : t("trade.termsProforma") })}</p>
        </div>
        <div className="flex flex-wrap gap-2"><Link href="/trade/catalog" className="btn btn-sun"><ScrollText className="size-4" aria-hidden />{t("trade.priceList")}</Link><Link href="/trade/api" className="btn btn-glass"><Code2 className="size-4" aria-hidden />{t("trade.apiFeeds")}</Link></div>
      </div>
    </section>
    <div className="mx-auto -mt-14 max-w-7xl px-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t("trade.statLines")} value={catalog.length} icon={<Boxes className="size-5" aria-hidden />} />
        <Stat label={t("trade.statInStock")} value={inStock} icon={<PackageCheck className="size-5" aria-hidden />} />
        <Stat label={t("trade.statDue")} value={due} icon={<CalendarClock className="size-5" aria-hidden />} />
        <Stat label={t("trade.statTier")} value={account.price_tier === "dealer" ? t("trade.dealer") : t("trade.standard")} icon={<BadgeCheck className="size-5" aria-hidden />} tone="accent" />
      </div>
      <div className="mt-12 flex items-end justify-between"><h2 className="display text-2xl">{t("trade.recentOrders")}</h2><Link href="/trade/orders" className="text-sm font-semibold text-ocean hover:underline">{t("trade.allOrders")}</Link></div>
      <div className="card mt-4 overflow-x-auto">
      <table className="table">
        <thead><tr><th>{t("common.order")}</th><th>{t("trade.yourRef")}</th><th>{t("common.date")}</th><th>{t("common.status")}</th><th className="text-right">{t("trade.totalIncVat")}</th></tr></thead>
        <tbody>{orders?.length ? orders.map((o) => (
          <tr key={o.id}><td className="font-semibold">#{o.number}</td><td>{o.customer_ref ?? "–"}</td><td>{date(o.created_at)}</td><td><OrderPill status={o.status} label={t(`orderStatus.${o.status}` as MessageKey)} /></td><td className="tnum text-right font-semibold">{money(o.total_pence)}</td></tr>
        )) : <tr><td colSpan={5} className="py-8 text-center text-navy/70">{t("common.noOrders")}</td></tr>}</tbody>
      </table>
      </div>
    </div>
    </>
  );
}
