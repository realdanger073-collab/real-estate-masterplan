import type { MetadataRoute } from "next";

const baseUrl = "https://real-estate-masterplan-cdn8.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ["/ar", "/en", "/ar/project", "/en/project", "/ar/masterplan", "/en/masterplan"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: path.endsWith("/masterplan") ? "monthly" : "weekly",
    priority: path === "/ar" || path === "/en" ? 1 : 0.7,
  }));
}
