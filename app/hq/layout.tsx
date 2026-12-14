import type { Metadata, Viewport } from "next";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { OPEN } from "@/lib/hq/data";
import { HqNav } from "./nav";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: "Seasprite HQ", template: "%s | Seasprite HQ" },
  manifest: "/hq/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Seasprite HQ", statusBarStyle: "black-translucent" },
  icons: { apple: "/hq/icon/180", icon: "/hq/icon/192" },
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#03203e", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default async function HqLayout({ children }: { children: React.ReactNode }) {
  await requireStaff("/hq");
  const { count } = await supabaseAdmin().from("orders").select("id", { count: "exact", head: true }).in("status", OPEN.filter((s) => s !== "pending_payment"));
  return (
    <div className="min-h-dvh bg-foam text-navy">
      <div className="mx-auto max-w-md pb-[calc(5rem+env(safe-area-inset-bottom))]">{children}</div>
      <HqNav toDo={count ?? 0} />
    </div>
  );
}
