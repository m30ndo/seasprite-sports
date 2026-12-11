import { AuthForm } from "@/components/auth-form";
import { getT } from "@/lib/i18n/server";
export async function generateMetadata() { const t = await getT(); return { title: t("auth.signIn") }; }
export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <div className="px-5 py-16"><AuthForm next={next} /></div>;
}
