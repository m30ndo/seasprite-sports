"use client";
import { useActionState } from "react";
import { applyForTrade } from "../actions";

export function ApplyForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(applyForTrade, null);
  return (
    <form action={action} className="card space-y-4 p-8">
      <p className="eyebrow text-ocean">Trade application</p>
      <h1 className="display text-3xl">Tell us about your business</h1>
      <p className="text-sm text-navy/60">Applying as {email}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="company_name">Business name</label><input id="company_name" name="company_name" required className="input" /></div>
        <div><label className="label" htmlFor="contact_name">Your name</label><input id="contact_name" name="contact_name" className="input" /></div>
        <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" className="input" /></div>
        <div><label className="label" htmlFor="website">Website</label><input id="website" name="website" className="input" placeholder="https://" /></div>
        <div><label className="label" htmlFor="vat_number">VAT number</label><input id="vat_number" name="vat_number" className="input" /></div>
        <div><label className="label" htmlFor="postcode">Postcode</label><input id="postcode" name="postcode" className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="line1">Shop address</label><input id="line1" name="line1" className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="city">Town</label><input id="city" name="city" className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="about">What do you do, and which brands interest you?</label><textarea id="about" name="about" rows={4} className="input" /></div>
      </div>
      {(state as { error?: string } | null)?.error && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral">{(state as { error: string }).error}</p>}
      <button disabled={pending} className="btn btn-primary">Send application</button>
    </form>
  );
}
