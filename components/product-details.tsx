import { Reveal } from "@/components/motion";

// The longer "about this product" content under a product: write-up, spec chart, extra photos and video.
// Brought across from the old Shopify product pages (photos live in public/products/details).
export type DetailBlock =
  | { type: "text"; heading?: string | null; body: string }
  | { type: "specs"; rows: string[][]; head?: number }
  | { type: "images"; images: string[] }
  | { type: "video"; youtube: string };

const isBullet = (s: string) => /^[•\-–]\s/.test(s);
// A short single line with no full stop reads as a small subheading ("Key Features", "Specs").
const isSubhead = (s: string) => !s.includes("\n") && s.length <= 48 && !/[.!?:,;]$/.test(s) && !isBullet(s);

function Text({ heading, body }: { heading?: string | null; body: string }) {
  const paras = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  // Group runs of bullet paragraphs (and bullet lines) into one list.
  const parts: ({ kind: "p" | "h"; text: string } | { kind: "ul"; items: string[] })[] = [];
  for (const p of paras) {
    const lines = p.split("\n");
    if (lines.every(isBullet)) {
      const items = lines.map((l) => l.replace(/^[•\-–]\s*/, ""));
      const last = parts[parts.length - 1];
      if (last?.kind === "ul") last.items.push(...items); else parts.push({ kind: "ul", items });
    } else parts.push({ kind: isSubhead(p) ? "h" : "p", text: p });
  }
  return (
    <div className="mx-auto max-w-3xl">
      {heading && <h3 className="display text-2xl [text-wrap:balance] md:text-3xl">{heading}</h3>}
      <div className={heading ? "mt-4 space-y-4" : "space-y-4"}>
        {parts.map((x, i) =>
          x.kind === "ul" ? (
            <ul key={i} className="grid gap-2 pl-1">
              {x.items.map((it, j) => <li key={j} className="flex gap-3 leading-relaxed text-navy/75"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-ocean" aria-hidden />{it}</li>)}
            </ul>
          ) : x.kind === "h" ? (
            <h4 key={i} className="pt-2 font-semibold uppercase tracking-wide text-ocean">{x.text}</h4>
          ) : (
            <p key={i} className="whitespace-pre-line leading-relaxed text-navy/75">{x.text}</p>
          ),
        )}
      </div>
    </div>
  );
}

function Specs({ rows, head = 1, label }: { rows: string[][]; head?: number; label: string }) {
  const cols = Math.max(...rows.map((r) => r.length));
  const pad = (r: string[]) => [...r, ...Array(cols - r.length).fill("")];
  const top = rows.slice(0, head), rest = rows.slice(head);
  return (
    <figure className="mx-auto max-w-5xl">
      <figcaption className="eyebrow mb-3 text-ocean">{label}</figcaption>
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-max border-collapse text-sm">
          <thead className="bg-foam">
            {top.map((r, i) => (
              <tr key={i}>{pad(r).map((c, j) => <th key={j} scope="col" className={`px-4 text-left font-semibold ${i === 0 ? "pt-3" : "pb-3 text-xs font-normal text-navy/60"} ${top.length === 1 ? "pb-3" : ""}`}>{c}</th>)}</tr>
            ))}
          </thead>
          <tbody>
            {rest.map((r, i) => (
              <tr key={i} className="border-t border-line">
                {pad(r).map((c, j) => j === 0
                  ? <th key={j} scope="row" className="px-4 py-2.5 text-left font-semibold">{c}</th>
                  : <td key={j} className="px-4 py-2.5 tabular-nums text-navy/80">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

/* eslint-disable @next/next/no-img-element */
function Images({ images, alt }: { images: string[]; alt: string }) {
  return (
    <div className={`mx-auto grid max-w-5xl gap-4 ${images.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {images.map((src) => (
        <img key={src} src={src} alt={alt} loading="lazy" className="w-full rounded-[24px] border border-line bg-white object-cover" />
      ))}
    </div>
  );
}

export function ProductDetails({ blocks, name, labels }: { blocks: DetailBlock[]; name: string; labels: { title: string; specs: string; video: string } }) {
  if (!blocks?.length) return null;
  return (
    <section className="mt-16 border-t border-line pt-14 md:mt-24 md:pt-20" aria-labelledby="product-details">
      <h2 id="product-details" className="display mx-auto mb-10 max-w-3xl text-3xl md:text-4xl">{labels.title}</h2>
      <div className="space-y-12 md:space-y-16">
        {blocks.map((b, i) => (
          <Reveal key={i}>
            {b.type === "text" ? <Text heading={b.heading} body={b.body} />
              : b.type === "specs" ? <Specs rows={b.rows} head={b.head} label={labels.specs} />
              : b.type === "images" ? <Images images={b.images} alt={name} />
              : (
                <div className="mx-auto max-w-4xl">
                  <div className="aspect-video overflow-hidden rounded-[24px] border border-line bg-black">
                    <iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.youtube)}`} title={`${name}: ${labels.video}`} loading="lazy"
                      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen className="h-full w-full" />
                  </div>
                </div>
              )}
          </Reveal>
        ))}
      </div>
    </section>
  );
}
