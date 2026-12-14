import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The Seasprite HQ demo app (static file) at /hq-demo
  async rewrites() { return [{ source: "/hq-demo", destination: "/hq-demo/index.html" }]; },
};
export default nextConfig;
