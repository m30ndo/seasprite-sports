import type { Metadata } from "next";
import "./globals.css";
import { SITE } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { LOCALE_TAG } from "@/lib/i18n/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Seasprite Sports | UK distributor for Ezzy, RRD, Chinook, MK, Atan", template: "%s | Seasprite Sports" },
  description: "Official UK distributor for RRD, Ezzy, MK Booms, AV Boards, Chinook, Atan, Windsurfing Hawaii and Lefeet. Free UK shipping over £50.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={LOCALE_TAG[await getLocale()]}>
      <body>{children}</body>
    </html>
  );
}
