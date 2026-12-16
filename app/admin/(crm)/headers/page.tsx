import Link from "next/link";
import { PanelTop } from "lucide-react";
import { AdminTitle } from "@/components/admin-ui";
import { getAllPageHeaders, PAGE_HEADER_DEFAULT, isCustom } from "@/lib/page-headers";
import { headerPages } from "./data";

export default async function PageHeadersAdmin() {
  const [pages, saved] = await Promise.all([headerPages(), getAllPageHeaders()]);
  const groups = ["Brand pages", "Other pages"] as const;
  return (
    <>
      <AdminTitle icon={<PanelTop className="size-6" aria-hidden />} title="Page headers" sub="Website · a photo or video behind each page's header, under a see-through colour, with your own text" />
      <div className="space-y-8">
        {groups.map((g) => (
          <section key={g}>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-navy/60">{g}</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {pages.filter((p) => p.group === g).map((p) => {
                const h = saved[p.key] ?? PAGE_HEADER_DEFAULT;
                const status = h.video_url ? "Video" : h.image_url ? "Photo" : isCustom(h) ? "Own text" : "Standard";
                return (
                  <Link key={p.key} href={`/admin/headers/${p.key}`} className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
                    <div className="relative isolate aspect-[3/1] overflow-hidden bg-[#03203e]">
                      {h.image_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={h.image_url} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
                      )}
                      {h.video_url && !h.image_url && <video src={`${h.video_url}#t=0.1`} muted playsInline preload="metadata" className="absolute inset-0 -z-20 h-full w-full object-cover" />}
                      {(h.image_url || h.video_url) && h.tint !== "none" && <div className="absolute inset-0 -z-10 mix-blend-multiply" style={{ backgroundColor: h.tint === "dark" ? `rgba(2,12,24,${h.strength / 100})` : `rgba(0,79,159,${h.strength / 100})` }} />}
                      <p className="display absolute bottom-3 left-4 text-2xl text-white">{h.heading || p.defaults.heading}</p>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="font-semibold">{p.name}</span>
                      <span className={`pill ${status === "Standard" ? "bg-navy/5 text-navy/70" : "bg-ocean/10 text-ocean"}`}>{status}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
