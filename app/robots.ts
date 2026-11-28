import type { MetadataRoute } from "next";

const baseUrl = "https://real-estate-masterplan-cdn8.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/ar", "/en"], disallow: ["/admin", "/api", "/_next"] }],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
