import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import { Wordmark } from "@/components/ui";

export const metadata = { title: "Private preview", robots: { index: false } };

async function enter(fd: FormData) {
  "use server";
  const pw = process.env.PREVIEW_PASSWORD;
  const next = String(fd.get("next") || "/");
  if (!pw || fd.get("password") !== pw) redirect(`/preview?error=1&next=${encodeURIComponent(next)}`);
  const token = createHash("sha256").update(`seasprite-preview:${pw}`).digest("hex");
  (await cookies()).set("ss_preview", token, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/" });
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export default async function Preview({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <main className="grid min-h-dvh place-items-center bg-deep px-5">
      <form action={enter} className="card w-full max-w-sm space-y-4 p-8">
        <p className="text-3xl"><Wordmark /></p>
        <h1 className="text-lg font-bold">Private preview</h1>
        <input type="hidden" name="next" value={next ?? "/"} />
        <input name="password" type="password" required placeholder="Preview password" className="input" aria-label="Preview password" autoFocus />
        {error && <p className="text-sm text-coral">That password isn&rsquo;t right.</p>}
        <button className="btn btn-primary w-full">Enter</button>
      </form>
    </main>
  );
}
