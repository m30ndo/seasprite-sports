import { supabaseAdmin } from "@/lib/supabase";
import { PageTitle } from "@/components/ui";
import { saveSettings } from "@/app/admin/actions";

export default async function Settings() {
  const { data } = await supabaseAdmin().from("settings").select("value").eq("key", "shipping").maybeSingle();
  const s = (data?.value ?? { free_over_pence: 5000, flat_pence: 795 }) as { free_over_pence: number; flat_pence: number };
  return (
    <>
      <PageTitle title="Settings" />
      <form action={saveSettings} className="card max-w-lg space-y-4 bg-white p-6">
        <h2 className="font-bold">Shop delivery</h2>
        <div><label className="label" htmlFor="free_over">Free UK delivery over (£)</label><input id="free_over" name="free_over" defaultValue={(s.free_over_pence / 100).toFixed(2)} className="input" /></div>
        <div><label className="label" htmlFor="flat">Delivery charge below that (£)</label><input id="flat" name="flat" defaultValue={(s.flat_pence / 100).toFixed(2)} className="input" /></div>
        <button className="btn btn-primary">Save</button>
        <p className="text-sm text-navy/60">Payments: {process.env.STRIPE_SECRET_KEY ? "Stripe connected." : "Stripe not connected yet (orders wait for payment in admin)."}</p>
      </form>
    </>
  );
}
