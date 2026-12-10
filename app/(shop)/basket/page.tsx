import { BasketView } from "./basket-view";
export const metadata = { title: "Basket" };
export default function Basket() {
  return <div className="mx-auto max-w-6xl px-5 py-12"><BasketView stripeLive={Boolean(process.env.STRIPE_SECRET_KEY)} /></div>;
}
