import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticPaths = [
    "/ar", "/en",
    "/ar/properties", "/en/properties",
    "/ar/services", "/en/services",
    "/ar/offers", "/en/offers",
    "/ar/about", "/en/about",
    "/ar/project", "/en/project",
    "/ar/masterplan", "/en/masterplan",
  ];
  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    alternates: { languages: { ar: `${baseUrl}/ar${path.slice(3)}`, en: `${baseUrl}/en${path.slice(3)}`, "x-default": `${baseUrl}/ar${path.slice(3)}` } },
    changeFrequency: path.endsWith("/masterplan") ? "monthly" : "weekly",
    priority: path === "/ar" || path === "/en" ? 1 : path.endsWith("/properties") || path.endsWith("/offers") ? 0.8 : 0.7,
  }));

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return staticEntries;
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("plots").select("id,updated_at")
      .eq("is_published", true).eq("is_demo", false).limit(5000);
    const propertyEntries: MetadataRoute.Sitemap = (data ?? []).flatMap((property) =>
      (["ar", "en"] as const).map((locale) => ({
        url: `${baseUrl}/${locale}/properties/${property.id}`,
        lastModified: property.updated_at ? new Date(property.updated_at) : undefined,
        alternates: { languages: { ar: `${baseUrl}/ar/properties/${property.id}`, en: `${baseUrl}/en/properties/${property.id}`, "x-default": `${baseUrl}/ar/properties/${property.id}` } },
        changeFrequency: "weekly" as const,
        priority: 0.75,
      })),
    );
    return [...staticEntries, ...propertyEntries];
  } catch {
    return staticEntries;
  }
}
