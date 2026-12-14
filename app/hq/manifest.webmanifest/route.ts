export const dynamic = "force-static";
export function GET() {
  return Response.json({
    name: "Seasprite HQ", short_name: "Seasprite HQ", start_url: "/hq", scope: "/hq", display: "standalone",
    background_color: "#03203e", theme_color: "#03203e",
    icons: [{ src: "/hq/icon/192", sizes: "192x192", type: "image/png" }, { src: "/hq/icon/512", sizes: "512x512", type: "image/png", purpose: "any maskable" }],
  }, { headers: { "content-type": "application/manifest+json" } });
}
