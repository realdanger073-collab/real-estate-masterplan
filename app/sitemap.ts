import { legalPages } from "@/lib/rega-legal";
import { SHOW_PUBLIC_MASTERPLAN } from "@/lib/public-navigation";
import type { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase/server";
import { getPublishedProjects, isBashayerPublic } from "@/lib/projects";
import { isBashayer } from "@/lib/project-visibility";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const showBashayer = await isBashayerPublic();
  const staticPaths = [
    "/ar", "/en",
    "/ar/properties", "/en/properties",
    "/ar/services", "/en/services",
    "/ar/offers", "/en/offers",
    "/ar/about", "/en/about",
    "/ar/projects", "/en/projects",
    "/ar/gallery", "/en/gallery",
    "/ar/complaints", "/en/complaints",
    ...Object.keys(legalPages).flatMap(policy => ["/ar/legal/"+policy,"/en/legal/"+policy]),
    ...(SHOW_PUBLIC_MASTERPLAN ? ["/ar/masterplan", "/en/masterplan"] : []),
    ...(showBashayer ? ["/ar/stations/al-bashayer", "/en/stations/al-bashayer"] : []),
    "/ar/stations/dhahban", "/en/stations/dhahban",
  ];
  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    alternates: { languages: { ar: `${baseUrl}/ar${path.slice(3)}`, en: `${baseUrl}/en${path.slice(3)}`, "x-default": `${baseUrl}/ar${path.slice(3)}` } },
    changeFrequency: path.endsWith("/masterplan") ? "monthly" : "weekly",
    priority: path === "/ar" || path === "/en" ? 1 : path.endsWith("/properties") || path.endsWith("/offers") ? 0.8 : 0.7,
  }));

  const dohaLanguages = { ar: baseUrl + "/doha", en: baseUrl + "/en/projects/doha-hills", "x-default": baseUrl + "/doha" };
  staticEntries.push({ url: dohaLanguages.ar, alternates: { languages: dohaLanguages } }, { url: dohaLanguages.en, alternates: { languages: dohaLanguages } });
  for (const [ar, en] of [["/riwa1", "/en/riwa1"], ["/riwa2", "/en/riwa2"]]) {
    const languages = { ar: baseUrl + ar, en: baseUrl + en, "x-default": baseUrl + ar };
    staticEntries.push({ url: languages.ar, alternates: { languages } }, { url: languages.en, alternates: { languages } });
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return staticEntries;
  try {
    const supabase = createPublicClient();
    const [{ data }, { projects }] = await Promise.all([
      supabase.from("plots").select("id,updated_at,project_key").eq("is_published", true).eq("is_demo", false).order("id").limit(1000),
      getPublishedProjects(),
    ]);
    const propertyEntries: MetadataRoute.Sitemap = (data ?? []).filter(property => showBashayer || !isBashayer(property.project_key)).flatMap((property) =>
      (["ar", "en"] as const).map((locale) => ({
        url: `${baseUrl}/${locale}/properties/${property.id}`,
        lastModified: property.updated_at ? new Date(property.updated_at) : undefined,
        alternates: { languages: { ar: `${baseUrl}/ar/properties/${property.id}`, en: `${baseUrl}/en/properties/${property.id}`, "x-default": `${baseUrl}/ar/properties/${property.id}` } },
        changeFrequency: "weekly" as const,
        priority: 0.75,
      })),
    );
    const projectEntries: MetadataRoute.Sitemap = projects.filter(project => !["doha-hills", "riwa-1", "riwa-2", "dhahban"].includes(project.key) && !isBashayer(project.key)).flatMap((project) => {
      const path = "/projects/" + project.key;
      const ar = baseUrl + "/ar" + path;
      const en = baseUrl + "/en" + path;
      return [ar, en].map((url) => ({ url, lastModified: project.updated_at,
        alternates: { languages: { ar, en, "x-default": ar } } }));
    });
    return [...new Map([...staticEntries, ...projectEntries, ...propertyEntries].map(entry => [entry.url, entry])).values()];
  } catch {
    return staticEntries;
  }
}
