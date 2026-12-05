import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site-url";
import { isIndexingEnabled } from "@/lib/website-analytics";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  if (!isIndexingEnabled(process.env.NEXT_PUBLIC_SITE_URL, process.env.AWAED_INDEXING_ENABLED)) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: [{ userAgent: "*", allow: ["/ar", "/en", "/doha"], disallow: ["/admin", "/api", "/invite", "/r/"] }],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
