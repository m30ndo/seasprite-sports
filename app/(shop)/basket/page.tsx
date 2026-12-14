import { BasketView } from "./basket-view";
import { getT } from "@/lib/i18n/server";
export async function generateMetadata() { const t = await getT(); return { title: t("basket.title") }; }
export default function Basket() {
  return <div className="mx-auto max-w-7xl px-5 py-12"><BasketView stripeLive={Boolean(process.env.STRIPE_SECRET_KEY)} /></div>;
}
