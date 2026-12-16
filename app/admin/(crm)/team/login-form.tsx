"use client";
import { useActionState, useState } from "react";
import { Check, Copy, Eye, EyeOff, Shuffle } from "lucide-react";
import { ROLES, SECTIONS, type Role } from "@/lib/access";

type State = { error?: string; ok?: string } | null;
type Action = (s: State, fd: FormData) => Promise<State>;

/** Easy-to-read password: three short words-ish chunks plus digits, no look-alike letters. */
function makePassword() {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const n = new Uint32Array(12);
  crypto.getRandomValues(n);
  const s = Array.from(n, (x) => chars[x % chars.length]).join("");
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8, 12)}`;
}

export function PasswordField({ id = "password", label = "Password" }: { id?: string; label?: string }) {
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-56 flex-1">
          <input id={id} name="password" type={show ? "text" : "password"} required minLength={8} autoComplete="new-password" value={value}
            onChange={(e) => { setValue(e.target.value); setCopied(false); }} className="input pr-10 font-mono" />
          <button type="button" onClick={() => setShow(!show)} className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-navy/60 hover:text-navy" aria-label={show ? "Hide password" : "Show password"}>
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setValue(makePassword()); setShow(true); setCopied(false); }}><Shuffle className="size-4" aria-hidden />Make one up</button>
        {value && <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(value).then(() => setCopied(true))}>{copied ? <Check className="size-4 text-kelp" aria-hidden /> : <Copy className="size-4" aria-hidden />}{copied ? "Copied" : "Copy"}</button>}
      </div>
      <p className="mt-1.5 text-xs text-navy/60">At least 8 characters. Copy it before saving: it isn&rsquo;t shown again.</p>
    </div>
  );
}

export function LoginForm({ action, initial, isNew, isSelf }: {
  action: Action; isNew?: boolean; isSelf?: boolean;
  initial?: { full_name: string | null; email?: string; role: Role; sections: string[]; active: boolean; expires_at: string | null };
}) {
  const [state, run, pending] = useActionState(action, null);
  const [role, setRole] = useState<Role>(initial?.role ?? "admin");
  const [ticked, setTicked] = useState<string[]>(initial?.sections ?? []);
  const toggle = (k: string) => setTicked((t) => (t.includes(k) ? t.filter((x) => x !== k) : [...t, k]));
  const everything = role === "super_admin";
  return (
    <form action={run} className="space-y-6">
      <section className="card space-y-4 p-6">
        <h2 className="font-bold">Who</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="full_name">Name</label><input id="full_name" name="full_name" defaultValue={initial?.full_name ?? ""} className="input" placeholder="e.g. Sam Smith" /></div>
          {isNew
            ? <div><label className="label" htmlFor="email">Email (they sign in with this)</label><input id="email" name="email" type="email" required className="input" autoComplete="off" /></div>
            : <div><p className="label">Email</p><p className="py-2.5 text-sm">{initial?.email}</p></div>}
        </div>
        {isNew && <PasswordField />}
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="font-bold">Kind of login</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {ROLES.map((r) => (
            <label key={r.key} className={`flex cursor-pointer gap-3 rounded-2xl border p-4 transition ${role === r.key ? "border-ocean bg-ocean/5 ring-1 ring-ocean" : "border-line hover:border-navy/40"} ${isSelf && r.key !== "super_admin" ? "pointer-events-none opacity-50" : ""}`}>
              <input type="radio" name="role" value={r.key} checked={role === r.key} onChange={() => setRole(r.key)} className="mt-1 accent-[var(--color-ocean)]" disabled={isSelf && r.key !== "super_admin"} />
              <span><span className="block font-semibold">{r.label}</span><span className="block text-sm text-navy/70">{r.help}</span></span>
            </label>
          ))}
        </div>
        {isSelf && <input type="hidden" name="role" value="super_admin" />}
      </section>

      <section className="card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold">{role === "demo" ? "What they can look at" : "What they can use"}</h2>
          {!everything && <div className="flex gap-2 text-sm">
            <button type="button" className="font-semibold text-ocean" onClick={() => setTicked(SECTIONS.map((s) => s.key))}>Tick all</button>
            <span className="text-navy/30">·</span>
            <button type="button" className="font-semibold text-ocean" onClick={() => setTicked([])}>Clear</button>
          </div>}
        </div>
        {everything
          ? <p className="text-sm text-navy/70">Super admins can use every section, plus this Team logins page.</p>
          : <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {SECTIONS.map((s) => (
                <label key={s.key} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${ticked.includes(s.key) ? "border-ocean/60 bg-ocean/5" : "border-line hover:border-navy/40"}`}>
                  <input type="checkbox" name="sections" value={s.key} checked={ticked.includes(s.key)} onChange={() => toggle(s.key)} className="mt-1 size-4 accent-[var(--color-ocean)]" />
                  <span><span className="block text-sm font-semibold">{s.label}</span><span className="block text-xs text-navy/65">{s.help}</span></span>
                </label>
              ))}
            </div>}
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="font-bold">When it works</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="expires_on">Stops working after (optional)</label>
            <input id="expires_on" name="expires_on" type="date" disabled={isSelf} defaultValue={initial?.expires_at ? initial.expires_at.slice(0, 10) : ""} className="input" />
            <p className="mt-1.5 text-xs text-navy/60">{role === "demo" ? "Handy for a demo pass: it switches itself off after this day." : "Leave empty to keep it working."}</p>
          </div>
          {!isNew && (
            <label className={`flex items-center gap-3 self-center ${isSelf ? "opacity-50" : "cursor-pointer"}`}>
              <input type="checkbox" name="active" defaultChecked={initial?.active ?? true} disabled={isSelf} className="size-5 accent-[var(--color-ocean)]" />
              <span><span className="block font-semibold">Login switched on</span><span className="block text-xs text-navy/65">Untick to stop them signing in without deleting anything.</span></span>
            </label>
          )}
          {isSelf && <input type="hidden" name="active" value="on" />}
        </div>
      </section>

      {state?.error && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral">{state.error}</p>}
      {state?.ok && <p className="rounded-lg bg-kelp/10 p-3 text-sm text-kelp">{state.ok}</p>}
      <button disabled={pending} className="btn btn-primary">{isNew ? "Create login" : "Save changes"}</button>
    </form>
  );
}

export function PasswordForm({ action }: { action: Action }) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form action={run} className="card space-y-4 p-6">
      <h2 className="font-bold">Set a new password</h2>
      <PasswordField id="new_password" label="New password" />
      {state?.error && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral">{state.error}</p>}
      {state?.ok && <p className="rounded-lg bg-kelp/10 p-3 text-sm text-kelp">{state.ok}</p>}
      <button disabled={pending} className="btn btn-ghost">Change password</button>
    </form>
  );
}
