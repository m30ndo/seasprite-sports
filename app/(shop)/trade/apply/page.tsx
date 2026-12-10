import { redirect } from "next/navigation";
import { currentUser, tradeAccountFor } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";
import { ApplyForm } from "./apply-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Apply for a trade account" };

export default async function Apply() {
  const user = await currentUser();
  if (!user) return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <p className="mb-6 text-center text-navy/70">First, create a login (or sign in) for your business. Then tell us about your shop.</p>
      <AuthForm next="/trade/apply" title="Your trade login" />
    </div>
  );
  if (await tradeAccountFor(user.id)) redirect("/trade");
  return <div className="mx-auto max-w-2xl px-5 py-12"><ApplyForm email={user.email!} /></div>;
}
