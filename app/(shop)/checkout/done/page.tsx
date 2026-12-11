import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import { money } from "@/lib/format";
import { ClearBasket } from "./clear-basket";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() { const t = await getT(); return { title: t("done.title") }; }

export default async function Done({ searchParams }: { searchParams: Promise<{ order?: string; test?: string }> }) {
  const { order: id, test } = await searchParams;
  const { data: order } = id ? await supabaseAdmin().from("orders").select("number, email, total_pence, status").eq("id", id).maybeSingle() : { data: null };
  const t = await getT();
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <ClearBasket />
      <p className="eyebrow text-ocean">{order ? t("done.order", { n: order.number }) : t("done.received")}</p>
      <h1 className="display mt-3 text-5xl">{t("done.heading")}</h1>
      {order && <p className="mt-6 text-navy/75">{t("done.sent", { email: order.email, total: money(order.total_pence) })}</p>}
      {test && <p className="mt-4 rounded-lg bg-sun/20 p-3 text-sm">{t("done.test")}</p>}
      <Link href="/" className="btn btn-primary mt-10">{t("done.back")}</Link>
    </div>
  );
}
