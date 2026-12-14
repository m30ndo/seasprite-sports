import { ImageResponse } from "next/og";
import { LOGO_PATH, LOGO_VIEWBOX } from "@/components/logo-path";

/** App icon: white Seasprite logo on navy, "HQ" in gold underneath. */
export async function GET(_: Request, { params }: { params: Promise<{ size: string }> }) {
  const s = Math.min(1024, Math.max(32, Number((await params).size) || 192));
  return new ImageResponse(
    (
      <div style={{ width: s, height: s, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(160deg,#03203e,#0e1b4d 55%,#004f9f)" }}>
        <svg viewBox={LOGO_VIEWBOX} width={s * 0.7} height={s * 0.7 * 42 / 474}><path d={LOGO_PATH} fill="#fff" /></svg>
        <div style={{ marginTop: s * 0.06, fontSize: s * 0.16, fontWeight: 800, color: "#ffb800", letterSpacing: s * 0.01 }}>HQ</div>
      </div>
    ),
    { width: s, height: s },
  );
}
