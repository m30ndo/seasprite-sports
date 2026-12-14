"use client";
import { useActionState } from "react";
import { applyForTrade } from "../actions";
import { useT } from "@/lib/i18n/client";

export function ApplyForm({ email }: { email: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(applyForTrade, null);
  return (
    <form action={action} className="card space-y-4 p-8">
      <p className="eyebrow text-ocean">{t("apply.eyebrow")}</p>
      <h1 className="display text-3xl">{t("apply.heading")}</h1>
      <p className="text-sm text-navy/72">{t("apply.applyingAs", { email })}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="company_name">{t("apply.business")}</label><input id="company_name" name="company_name" required className="input" /></div>
        <div><label className="label" htmlFor="contact_name">{t("apply.yourName")}</label><input id="contact_name" name="contact_name" className="input" /></div>
        <div><label className="label" htmlFor="phone">{t("apply.phone")}</label><input id="phone" name="phone" className="input" /></div>
        <div><label className="label" htmlFor="website">{t("apply.website")}</label><input id="website" name="website" className="input" placeholder="https://" /></div>
        <div><label className="label" htmlFor="vat_number">{t("apply.vat")}</label><input id="vat_number" name="vat_number" className="input" /></div>
        <div><label className="label" htmlFor="postcode">{t("apply.postcode")}</label><input id="postcode" name="postcode" className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="line1">{t("apply.address")}</label><input id="line1" name="line1" className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="city">{t("apply.town")}</label><input id="city" name="city" className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="about">{t("apply.about")}</label><textarea id="about" name="about" rows={4} className="input" /></div>
      </div>
      {(state as { error?: string } | null)?.error && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral">{(state as { error: string }).error}</p>}
      <button disabled={pending} className="btn btn-primary">{t("apply.send")}</button>
    </form>
  );
}
