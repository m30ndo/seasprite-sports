"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { heroUploadUrl } from "@/app/admin/actions";

/** Uploads straight from the browser to Supabase Storage (videos are too big to pass through the server). */
export function MediaField({ name, kind, label, initial, accept, hint, onChange, video }: { name: string; kind: "video" | "poster" | "product" | "banner"; label: string; initial: string; accept: string; hint: string; onChange?: (url: string) => void; video?: boolean }) {
  const [url, setUrl] = useState(initial);
  useEffect(() => { onChange?.(url); }, [url]); // eslint-disable-line react-hooks/exhaustive-deps
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const upload = async (file: File) => {
    setBusy(true); setErr("");
    try {
      const r = await heroUploadUrl(kind, file.name);
      if ("error" in r) throw new Error(r.error);
      const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
      const { error } = await sb.storage.from("site-media").uploadToSignedUrl(r.path, r.token, file, { contentType: file.type });
      if (error) throw error;
      setUrl(r.publicUrl);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-2">
      <label className="label" htmlFor={name}>{label}</label>
      <div className="overflow-hidden rounded-xl border border-line bg-foam">
        {url ? (kind === "video" || video
          ? <video src={url} className="aspect-video w-full object-cover" muted loop autoPlay playsInline />
          // eslint-disable-next-line @next/next/no-img-element
          : <img src={url} alt="" className={kind === "product" ? "aspect-square w-full bg-white object-contain p-4" : "aspect-video w-full object-cover"} />)
          : <div className={`grid ${kind === "product" ? "aspect-square" : "aspect-video"} place-items-center text-sm text-navy/70`}>Nothing uploaded yet</div>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="btn btn-ghost btn-sm cursor-pointer">{busy ? "Uploading…" : url ? "Replace" : "Upload"}
          <input type="file" accept={accept} className="sr-only" disabled={busy} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </label>
        {url && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setUrl("")}>Remove</button>}
        <span className="text-xs text-navy/70">{hint}</span>
      </div>
      <input id={name} name={name} value={url} onChange={(e) => setUrl(e.target.value)} className="input text-xs" placeholder="…or paste a URL" />
      {err && <p className="text-sm text-coral">{err}</p>}
    </div>
  );
}
