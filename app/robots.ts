import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  if (new URL(baseUrl).hostname === "awaed-real-estate-preview.realdanger073.workers.dev") {
    // Temporary public-page review; restore disallow "/" after review.
    // Preview noindex remains enforced by next.config.ts.
    return { rules: { userAgent: "*", allow: ["/ar", "/en", "/doha", "/_next/static/"], disallow: ["/admin", "/api", "/invite"] } };
  }
  return {
    rules: [{ userAgent: "*", allow: ["/ar", "/en", "/doha"], disallow: ["/admin", "/api"] }],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
