import { AuthForm } from "@/components/auth-form";
import { Wordmark } from "@/components/ui";
export const metadata = { title: "Staff sign in" };
const ERRORS: Record<string, string> = {
  "not-staff": "That login isn\u2019t a staff account.",
  expired: "That login has been switched off or has run out. Ask Seasprite for a new one.",
  "no-access": "That login hasn\u2019t been given any sections yet. Ask Seasprite to tick some.",
};
export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  return (
    <main className="grid min-h-dvh place-items-center bg-foam px-5">
      <div className="w-full">
        <p className="mb-6 text-center text-3xl"><Wordmark /></p>
        {error && ERRORS[error] && <p className="mx-auto mb-4 max-w-md rounded-lg bg-coral/10 p-3 text-center text-sm text-coral">{ERRORS[error]}</p>}
        <AuthForm next={next?.startsWith("/") && !next.startsWith("//") ? next : "/admin"} allowSignUp={false} title="Staff sign in" />
      </div>
    </main>
  );
}
