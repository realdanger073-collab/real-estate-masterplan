import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const baseUrl = getSiteUrl();
  return ["/ar", "/en", "/ar/properties", "/en/properties", "/ar/services", "/en/services", "/ar/offers", "/en/offers", "/ar/project", "/en/project", "/ar/about", "/en/about", "/ar/masterplan", "/en/masterplan"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: path.endsWith("/masterplan") ? "monthly" : "weekly",
    priority: path === "/ar" || path === "/en" ? 1 : 0.7,
  }));
}
