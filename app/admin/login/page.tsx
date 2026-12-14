import { AuthForm } from "@/components/auth-form";
import { Wordmark } from "@/components/ui";
export const metadata = { title: "Staff sign in" };
export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  return (
    <main className="grid min-h-dvh place-items-center bg-foam px-5">
      <div className="w-full">
        <p className="mb-6 text-center text-3xl"><Wordmark /></p>
        {error === "not-staff" && <p className="mx-auto mb-4 max-w-md rounded-lg bg-coral/10 p-3 text-center text-sm text-coral">That login isn&rsquo;t a staff account.</p>}
        <AuthForm next={next?.startsWith("/") && !next.startsWith("//") ? next : "/admin"} allowSignUp={false} title="Staff sign in" />
      </div>
    </main>
  );
}
