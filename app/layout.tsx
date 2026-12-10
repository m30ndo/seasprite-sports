import type { Metadata } from "next";
import "./globals.css";
import { SITE } from "@/lib/format";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Seasprite Sports | UK distributor for Ezzy, RRD, Chinook, MK, Atan", template: "%s | Seasprite Sports" },
  description: "Official UK distributor for RRD, Ezzy, MK Booms, AV Boards, Chinook, Atan, Windsurfing Hawaii and Lefeet. Free UK shipping over £50.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
