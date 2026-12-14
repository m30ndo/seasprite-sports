import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser, tradeAccountFor } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase";
import { date, money } from "@/lib/format";
import { PageTitle, Empty, OrderPill } from "@/components/ui";
import { signOut } from "@/app/auth/actions";
import { getT } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/translate";

export async function generateMetadata() { const t = await getT(); return { title: t("account.title") }; }
export const dynamic = "force-dynamic";

export default async function Account() {
  const user = await currentUser();
  if (!user) redirect("/signin?next=/account");
  const sb = await supabaseServer();
  const [{ data: orders }, trade] = await Promise.all([
    sb.from("orders").select("id, number, status, total_pence, created_at").eq("channel", "retail").order("created_at", { ascending: false }),
    tradeAccountFor(user.id),
  ]);
  const t = await getT();
  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <PageTitle eyebrow={user.email} title={t("account.title")}>
        <form action={signOut}><button className="btn btn-ghost btn-sm">{t("common.signOut")}</button></form>
      </PageTitle>
      {trade && <Link href="/trade" className="mb-8 flex items-center justify-between rounded-[20px] bg-[#03203e] p-6 font-semibold text-white transition hover:bg-ocean">{t("account.goTrade", { company: trade.company_name })}</Link>}
      <h2 className="mb-4 text-lg font-bold">{t("account.yourOrders")}</h2>
      {orders?.length ? (
        <div className="card overflow-x-auto"><table className="table">
          <thead><tr><th>{t("common.order")}</th><th>{t("common.date")}</th><th>{t("common.status")}</th><th className="text-right">{t("common.total")}</th></tr></thead>
          <tbody>{orders.map((o) => (
            <tr key={o.id}><td className="font-semibold">#{o.number}</td><td>{date(o.created_at)}</td><td><OrderPill status={o.status} label={t(`orderStatus.${o.status}` as MessageKey)} /></td><td className="tnum text-right">{money(o.total_pence)}</td></tr>
          ))}</tbody>
        </table></div>
      ) : <Empty>{t("common.noOrders")}</Empty>}
    </div>
  );
}
