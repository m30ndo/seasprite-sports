import { redirect } from "next/navigation";
import { requireTrade } from "@/lib/auth";
import { tradeCatalog } from "@/lib/trade";
import { QuickOrder } from "./quick-order";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const t = await getT(); return { title: t("catalog.title") }; }

export default async function TradeCatalogPage() {
  const { account } = await requireTrade();
  if (account.status !== "approved") redirect("/trade");
  const rows = await tradeCatalog(account);
  return (
    <div className="mx-auto max-w-[1600px] px-5 py-10 pb-40">
      <QuickOrder rows={rows} tier={account.price_tier} company={account.company_name} />
    </div>
  );
}
