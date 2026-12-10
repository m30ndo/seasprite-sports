import { AuthForm } from "@/components/auth-form";
export const metadata = { title: "Sign in" };
export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <div className="px-5 py-16"><AuthForm next={next} /></div>;
}
