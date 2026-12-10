"use client";
import { useActionState, useState } from "react";
import { signIn, signUp } from "@/app/auth/actions";

export function AuthForm({ next, allowSignUp = true, title }: { next?: string; allowSignUp?: boolean; title?: string }) {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [inState, inAction, inPending] = useActionState(signIn, null);
  const [upState, upAction, upPending] = useActionState(signUp, null);
  const state = (mode === "in" ? inState : upState) as { error?: string; ok?: string } | null;
  return (
    <div className="card mx-auto max-w-md p-8">
      <h1 className="display text-3xl">{title ?? (mode === "in" ? "Sign in" : "Create account")}</h1>
      <form action={mode === "in" ? inAction : upAction} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={next ?? ""} />
        {mode === "up" && <div><label className="label" htmlFor="full_name">Your name</label><input id="full_name" name="full_name" className="input" required /></div>}
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" autoComplete="email" /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required className="input" autoComplete={mode === "in" ? "current-password" : "new-password"} /></div>
        {state?.error && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral">{state.error}</p>}
        {state?.ok && <p className="rounded-lg bg-kelp/10 p-3 text-sm text-kelp">{state.ok}</p>}
        <button disabled={inPending || upPending} className="btn btn-primary w-full">{mode === "in" ? "Sign in" : "Create account"}</button>
      </form>
      {allowSignUp && (
        <p className="mt-6 text-center text-sm text-navy/70">
          {mode === "in" ? "New here? " : "Already have an account? "}
          <button className="font-semibold text-ocean" onClick={() => setMode(mode === "in" ? "up" : "in")}>{mode === "in" ? "Create an account" : "Sign in"}</button>
        </p>
      )}
    </div>
  );
}
