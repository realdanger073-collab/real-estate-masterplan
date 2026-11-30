import "server-only";
import { createPublicClient } from "@/lib/supabase/server";
import { isProjectKey, object } from "@/lib/parcel-plan";

export const catalogPrefix = "project:";
export type ProjectEntry = {
  key: string; name_ar: string; name_en: string; description_ar: string; description_en: string;
  location_ar: string; location_en: string; image_url: string; published: boolean; stage: "upcoming" | "past"; display_order: number; updated_at?: string;
};

export function readProject(key: string, raw: unknown, updatedAt?: string): ProjectEntry | null {
  const value = object(raw);
  if (!isProjectKey(key) || !value) return null;
  const str = (field: string) => typeof value[field] === "string" ? String(value[field]) : "";
  const nameAr = str("name_ar");
  const nameEn = str("name_en");
  if (!nameAr || !nameEn) return null;
  return {
    key, name_ar: nameAr, name_en: nameEn,
    description_ar: str("description_ar"), description_en: str("description_en"),
    location_ar: str("location_ar"), location_en: str("location_en"), image_url: str("image_url"),
    published: value.published === true, stage: value.stage === "past" ? "past" : "upcoming",
    display_order: typeof value.display_order === "number" && Number.isSafeInteger(value.display_order) ? value.display_order : 100, updated_at: updatedAt,
  };
}

export async function getPublishedProjects() {
  try {
    const { data, error } = await createPublicClient().from("project_content").select("key,value,updated_at")
      .like("key", "project:%").order("key").limit(100);
    if (error) return { projects: [], unavailable: true };
    return { projects: (data ?? []).flatMap((row) => {
      const project = readProject(row.key.slice(catalogPrefix.length), row.value, row.updated_at);
      return project?.published ? [project] : [];
    }).sort((a, b) => a.display_order - b.display_order || a.key.localeCompare(b.key)), unavailable: false };
  } catch {
    return { projects: [], unavailable: true };
  }
}
