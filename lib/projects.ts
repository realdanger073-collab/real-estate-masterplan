import { cache } from "react";
import { bashayerKey, bashayerVisibility, isBashayer } from "./project-visibility";
import "server-only";
import { createPublicClient } from "@/lib/supabase/server";
import { isProjectKey, object, type Position } from "@/lib/parcel-plan";

export const catalogPrefix = "project:";
export type ProjectEntry = {
  key: string; name_ar: string; name_en: string; description_ar: string; description_en: string;
  location_ar: string; location_en: string; image_url: string; published: boolean; stage: "upcoming" | "past"; display_order: number; updated_at?: string;
  portfolio_visible?: boolean; masterplan_visible: boolean; map_position: Position | null; map_source: string;
};

export function readMapPosition(input: unknown): Position | null {
  if (!Array.isArray(input) || input.length !== 2) return null;
  const [lng, lat] = input;
  return typeof lng === "number" && typeof lat === "number" && Number.isFinite(lng) && Number.isFinite(lat)
    && Math.abs(lng) <= 180 && Math.abs(lat) <= 85 && (lng !== 0 || lat !== 0) ? [lng, lat] : null;
}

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
    published: value.published === true, portfolio_visible: isBashayer(key) ? bashayerVisibility(value) : true, stage: value.stage === "past" ? "past" : "upcoming",
    masterplan_visible: value.masterplan_visible !== false,
    map_position: str("map_source").trim() ? readMapPosition(value.map_position) : null,
    map_source: str("map_source"),
    display_order: typeof value.display_order === "number" && Number.isSafeInteger(value.display_order) ? value.display_order : 100, updated_at: updatedAt,
  };
}

export const getPublishedProjects = cache(async () => {
  try {
    const { data, error } = await createPublicClient().from("project_content").select("key,value,updated_at")
      .like("key", "project:%").order("key").limit(100);
    if (error) return { projects: [], unavailable: true };
    const projects = (data ?? []).flatMap((row) =>
      readProject(row.key.slice(catalogPrefix.length), row.value, row.updated_at) ?? [],
    );
    const showBashayer = projects.some(project => project.key === bashayerKey && project.portfolio_visible);
    return { projects: projects.filter(project =>
      project.published && (!isBashayer(project.key) || showBashayer),
    ).sort((a, b) => a.display_order - b.display_order || a.key.localeCompare(b.key)), unavailable: false };
  } catch {
    return { projects: [], unavailable: true };
  }
});

export const isBashayerPublic = cache(async () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return false;
  const { projects } = await getPublishedProjects();
  return projects.some(project => project.key === bashayerKey);
});
