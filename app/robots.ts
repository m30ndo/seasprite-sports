import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return process.env.PREVIEW_PASSWORD ? { rules: { userAgent: "*", disallow: "/" } } : { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/trade", "/account", "/api"] } };
}
