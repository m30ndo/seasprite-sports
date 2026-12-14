/**
 * Product art: until real product photos are loaded, every product gets a drawn
 * illustration of what it is (sail, boom, mast, wing, boot…) on a brand-tinted panel.
 * Pure SVG + CSS, server-rendered, no images to download.
 */

type Kind = "sail" | "kite" | "boom" | "mast" | "wing" | "boot" | "bag" | "tee" | "fin" | "base";

const KIND_BY_CATEGORY: Record<string, Kind> = {
  sails: "sail", "rig-packages": "sail", "kitesurf-packs": "kite", wings: "wing",
  booms: "boom", "boom-parts": "boom", extensions: "base", bases: "base", masts: "mast",
  "3mm-wetsuit-boots": "boot", "3mm-wetsuit-shoes": "boot", "6mm-wetsuit-boots": "boot",
  bags: "bag", clothing: "tee", "harness-lines": "fin", accessories: "fin",
  "board-building": "fin", "build-and-repair": "fin",
};

/** Brand tints for the dark panels: each brand gets its own deep-water hue. */
const TINT: Record<string, [string, string]> = {
  ezzy: ["#0f3a66", "#061527"],
  rrd: ["#2a2f63", "#07112a"],
  chinook: ["#0d4a5a", "#04151d"],
  "mk-booms": ["#22365f", "#060f24"],
  atan: ["#11483f", "#041612"],
  "windsurfing-hawaii": ["#4a3a22", "#130d06"],
  seasprite: ["#0b4f9f", "#04152b"],
};

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Glyph({ kind }: { kind: Kind }) {
  switch (kind) {
    case "sail":
      return (
        <g {...STROKE}>
          <path d="M44 8 L44 92" strokeWidth={2.2} />
          <path d="M45 10 C 66 26 76 54 72 86 L 45 90 Z" fill="currentColor" fillOpacity={0.12} />
          <path d="M45 30 C 56 32 66 36 72 40" opacity={0.7} />
          <path d="M45 48 C 57 50 67 53 74 56" opacity={0.7} />
          <path d="M45 66 C 57 68 67 70 74 72" opacity={0.7} />
          <path d="M44 58 C 52 56 62 58 70 62" strokeWidth={2.6} />
        </g>
      );
    case "kite":
      return (
        <g {...STROKE}>
          <path d="M14 46 C 26 22 74 22 86 46 C 72 40 28 40 14 46 Z" fill="currentColor" fillOpacity={0.12} />
          <path d="M30 31 L30 40 M50 26 L50 38 M70 31 L70 40" opacity={0.7} />
          <path d="M16 47 L46 84 M84 47 L54 84" opacity={0.6} strokeWidth={1} />
          <path d="M42 84 L58 84" strokeWidth={2.4} />
        </g>
      );
    case "wing":
      return (
        <g {...STROKE}>
          <path d="M12 58 C 24 30 76 30 88 58 C 74 52 26 52 12 58 Z" fill="currentColor" fillOpacity={0.12} />
          <path d="M50 30 L50 54" strokeWidth={2.4} />
          <path d="M42 46 L46 46 M54 46 L58 46" strokeWidth={3} />
          <circle cx="44" cy="70" r="0" />
        </g>
      );
    case "boom":
      return (
        <g {...STROKE}>
          <path d="M14 50 C 14 38 30 34 52 36 C 70 37 84 42 88 50 C 84 58 70 63 52 64 C 30 66 14 62 14 50 Z" strokeWidth={2.4} />
          <path d="M14 50 L 8 50" strokeWidth={3} />
          <path d="M30 37 L30 63" opacity={0.25} strokeWidth={6} />
          <path d="M66 39 L66 61" opacity={0.25} strokeWidth={6} />
        </g>
      );
    case "mast":
      return (
        <g {...STROKE}>
          <path d="M50 6 L50 94" strokeWidth={3.2} />
          <path d="M50 6 L50 50" strokeWidth={1.6} stroke="white" opacity={0.6} />
          <path d="M45 50 L55 50" strokeWidth={2} />
          <path d="M46 94 L54 94" strokeWidth={3} />
        </g>
      );
    case "base":
      return (
        <g {...STROKE}>
          <rect x="40" y="16" width="20" height="44" rx="6" fill="currentColor" fillOpacity={0.12} strokeWidth={2} />
          <path d="M44 26 L56 26 M44 34 L56 34 M44 42 L56 42" opacity={0.6} />
          <path d="M50 60 L50 72" strokeWidth={2.4} />
          <rect x="36" y="72" width="28" height="12" rx="4" strokeWidth={2} />
        </g>
      );
    case "boot":
      return (
        <g {...STROKE}>
          <path d="M34 14 L58 14 L58 58 C 70 60 84 66 84 78 L84 84 L26 84 L26 66 C 26 58 34 56 34 48 Z" fill="currentColor" fillOpacity={0.12} strokeWidth={2} />
          <path d="M26 76 L84 76" opacity={0.6} />
          <path d="M34 24 L58 24" opacity={0.6} />
        </g>
      );
    case "bag":
      return (
        <g {...STROKE}>
          <rect x="14" y="38" width="72" height="40" rx="14" fill="currentColor" fillOpacity={0.12} strokeWidth={2} />
          <path d="M36 38 C 36 26 64 26 64 38" strokeWidth={2.4} />
          <path d="M24 58 L76 58" opacity={0.6} />
        </g>
      );
    case "tee":
      return (
        <g {...STROKE}>
          <path d="M36 18 L22 26 L12 40 L24 48 L30 42 L30 84 L70 84 L70 42 L76 48 L88 40 L78 26 L64 18 C 60 26 40 26 36 18 Z" fill="currentColor" fillOpacity={0.12} strokeWidth={2} />
        </g>
      );
    default:
      return (
        <g {...STROKE}>
          <path d="M40 22 C 58 30 66 52 62 80 L40 80 Z" fill="currentColor" fillOpacity={0.12} strokeWidth={2} />
          <path d="M34 80 L68 80" strokeWidth={2.6} />
        </g>
      );
  }
}

export function kindFor(categorySlug?: string | null): Kind {
  return (categorySlug && KIND_BY_CATEGORY[categorySlug]) || "fin";
}

export function ProductArt({ brandSlug, brandName, categorySlug, size = "card" }: { brandSlug?: string; brandName?: string; categorySlug?: string | null; size?: "card" | "hero" }) {
  const [a, b] = TINT[brandSlug ?? ""] ?? ["#103a63", "#051427"];
  const kind = kindFor(categorySlug);
  return (
    <div className="art relative h-full w-full overflow-hidden" style={{ background: `radial-gradient(90% 80% at 70% 15%, ${a} 0%, ${b} 75%)` }} aria-hidden>
      <div className="art-grid absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(70%_70%_at_50%_40%,#000,transparent)]" />
      <svg className="art-wave absolute inset-x-0 bottom-0 w-full text-[#3ad1ff]/10" viewBox="0 0 400 60" preserveAspectRatio="none">
        <path fill="currentColor" d="M0 30 C 60 10 120 50 200 30 S 340 10 400 30 V60 H0Z" />
      </svg>
      <span className={`art-name display-i pointer-events-none absolute -bottom-3 left-3 whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgba(58,209,255,.16)] ${size === "hero" ? "text-[9rem]" : "text-7xl"}`}>
        {brandName}
      </span>
      <div className="art-glow absolute left-1/2 top-[45%] size-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#3ad1ff]/15 blur-3xl" />
      <svg viewBox="0 0 100 100" className={`art-glyph absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#7fe2ff] drop-shadow-[0_0_14px_rgba(58,209,255,.55)] ${size === "hero" ? "h-[64%]" : "h-[60%]"}`}>
        <Glyph kind={kind} />
      </svg>
    </div>
  );
}

/** Small line icon for a category (used in menus and collection tiles). */
export function CategoryGlyph({ slug, className = "" }: { slug?: string | null; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <Glyph kind={kindFor(slug)} />
    </svg>
  );
}
