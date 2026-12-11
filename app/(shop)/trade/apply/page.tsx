import { redirect } from "next/navigation";
import { currentUser, tradeAccountFor } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";
import { ApplyForm } from "./apply-form";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const t = await getT(); return { title: t("apply.title") }; }

export default async function Apply() {
  const user = await currentUser();
  const t = await getT();
  if (!user) return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <p className="mb-6 text-center text-navy/70">{t("apply.intro")}</p>
      <AuthForm next="/trade/apply" title={t("auth.yourTradeLogin")} />
    </div>
  );
  if (await tradeAccountFor(user.id)) redirect("/trade");
  return <div className="mx-auto max-w-2xl px-5 py-12"><ApplyForm email={user.email!} /></div>;
}
