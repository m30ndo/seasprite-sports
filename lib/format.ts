export const SITE = {
  name: "Seasprite Sports",
  phone: "01903 778828",
  tradeEmail: "team@seaspritesports.com",
  address: "Unit 10, Brookside Business Park, Brookside Avenue, Rustington BN16 3LP",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
export const money = (pence: number | null | undefined) => (pence === null || pence === undefined ? "–" : gbp.format(pence / 100));

export const VAT_RATE = 0.2;
export const exVat = (incPence: number) => Math.round(incPence / (1 + VAT_RATE));

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, " and ").replace(/['"]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
