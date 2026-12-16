import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { requireSection } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { OPEN } from "@/lib/hq/data";
import { HqNav } from "./nav";
import { MotionProvider } from "@/components/motion";
import { HQ_THEME_COOKIE } from "./theme-cookie";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: "Seasprite HQ", template: "%s | Seasprite HQ" },
  manifest: "/hq/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Seasprite HQ", statusBarStyle: "black-translucent" },
  icons: { apple: "/hq/icon/180", icon: "/hq/icon/192" },
  robots: { index: false },
};
export async function generateViewport(): Promise<Viewport> {
  const dark = (await cookies()).get(HQ_THEME_COOKIE)?.value !== "light";
  return { themeColor: dark ? "#020c18" : "#eef4fb", viewportFit: "cover", width: "device-width", initialScale: 1 };
}

export default async function HqLayout({ children }: { children: React.ReactNode }) {
  const { staff } = await requireSection("hq", "/hq");
  const [{ count }, jar] = await Promise.all([
    supabaseAdmin().from("orders").select("id", { count: "exact", head: true }).in("status", OPEN.filter((s) => s !== "pending_payment")),
    cookies(),
  ]);
  const theme = jar.get(HQ_THEME_COOKIE)?.value === "light" ? "light" : "dark";
  return (
    <MotionProvider>
      <div data-theme={theme} className="hq relative min-h-dvh overflow-x-clip text-ink">
        <div aria-hidden className="hq-aurora pointer-events-none fixed inset-0 -z-10"><span /><span /><span /></div>
        <div className="mx-auto max-w-md pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
          {staff.role === "demo" && <p className="mx-4 mt-[calc(.75rem+env(safe-area-inset-top))] rounded-2xl bg-[#ffcf5c]/90 px-4 py-2 text-center text-xs font-semibold text-[#03203e]">Demo login: look around, nothing you change is saved.</p>}
          {children}
        </div>
        <HqNav toDo={count ?? 0} />
      </div>
    </MotionProvider>
  );
}
