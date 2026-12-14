import { supabaseAdmin } from "@/lib/supabase";
import { AdminTitle } from "@/components/admin-ui";
import { CreditCard, Settings as Cog, Truck } from "lucide-react";
import { saveSettings } from "@/app/admin/actions";

export default async function Settings() {
  const { data } = await supabaseAdmin().from("settings").select("value").eq("key", "shipping").maybeSingle();
  const s = (data?.value ?? { free_over_pence: 5000, flat_pence: 795 }) as { free_over_pence: number; flat_pence: number };
  return (
    <>
      <AdminTitle title="Settings" icon={<Cog className="size-6" aria-hidden />} sub="Shop-wide settings. Home page video and text are under Website." />
      <div className="grid max-w-4xl gap-4 md:grid-cols-2">
      <form action={saveSettings} className="card space-y-4 p-6">
        <h2 className="flex items-center gap-3 font-bold"><span className="grid size-9 place-items-center rounded-xl bg-foam text-ocean"><Truck className="size-5" aria-hidden /></span>Shop delivery</h2>
        <div><label className="label" htmlFor="free_over">Free UK delivery over (£)</label><input id="free_over" name="free_over" defaultValue={(s.free_over_pence / 100).toFixed(2)} className="input" /></div>
        <div><label className="label" htmlFor="flat">Delivery charge below that (£)</label><input id="flat" name="flat" defaultValue={(s.flat_pence / 100).toFixed(2)} className="input" /></div>
        <button className="btn btn-primary">Save</button>
      </form>
      <section className="card p-6">
        <h2 className="flex items-center gap-3 font-bold"><span className="grid size-9 place-items-center rounded-xl bg-foam text-ocean"><CreditCard className="size-5" aria-hidden /></span>Card payments</h2>
        <p className={`pill mt-4 ${process.env.STRIPE_SECRET_KEY ? "bg-kelp/15 text-kelp" : "bg-sun/20 text-sun-ink"}`}>{process.env.STRIPE_SECRET_KEY ? "Stripe connected" : "Stripe not connected yet"}</p>
        <p className="mt-3 text-sm text-navy/70">{process.env.STRIPE_SECRET_KEY ? "Shop orders are paid by card at checkout." : "Until Stripe keys are added in Vercel, shop orders wait in Orders for you to mark them paid."}</p>
      </section>
      </div>
    </>
  );
}
