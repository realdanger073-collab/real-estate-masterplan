"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";
import { isProjectKey, object } from "@/lib/parcel-plan";
import { bashayerKey } from "@/lib/project-visibility";
import { catalogPrefix, readMapPosition } from "@/lib/projects";

export async function saveProject(form: FormData) {
  const { supabase, user } = await requireAdmin();
  const read = (field: string, max: number) => {
    const value = form.get(field);
    const result = typeof value === "string" ? value.trim() : "";
    if (result.length > max) throw new Error("Project value too long.");
    return result;
  };
  const slug = read("key", 64);
  const version = read("version", 64);
  const image = read("image_url", 512);
  if (!isProjectKey(slug)) throw new Error("Invalid project key.");
  if (image) {
    const url = new URL(image);
    if (url.protocol !== "https:" || url.username || url.password) throw new Error("Project image must use HTTPS.");
  }
  const stage = read("stage", 12) || "upcoming";
  const order = read("display_order", 5) || "100";
  if (!["upcoming", "past"].includes(stage) || !/^\d{1,4}$/.test(order)) throw new Error("Invalid display order or stage.");
  const longitude = read("map_lng", 30);
  const latitude = read("map_lat", 30);
  const mapSource = read("map_source", 200);
  const mapPosition = longitude && latitude ? readMapPosition([Number(longitude), Number(latitude)]) : null;
  if ((longitude || latitude || mapSource) && (!mapPosition || !mapSource)) throw new Error("Provide valid WGS84 coordinates and their verification reference.");
  const published = form.get("published") === "on";
  const key = catalogPrefix + slug;
  let existing = null;
  if (slug === bashayerKey && version) {
    const { data, error } = await supabase.from("project_content").select("value")
      .eq("key", key).eq("updated_at", version).maybeSingle();
    existing = object(data?.value);
    if (error || !existing) throw new Error("Project save failed or the record changed.");
  }
  const value = {
    ...existing,
    stage, display_order: Number(order),
    name_ar: read("name_ar", 120), name_en: read("name_en", 120),
    description_ar: read("description_ar", 3000), description_en: read("description_en", 3000),
    location_ar: read("location_ar", 160), location_en: read("location_en", 160),
    image_url: image, published,
    masterplan_visible: form.get("masterplan_visible") === "on",
    ...(slug === bashayerKey ? { portfolio_visible: published } : {}),
    map_position: mapPosition, map_source: mapSource,
  };
  if (!value.name_ar || !value.name_en) throw new Error("Both project names are required.");
  const result = version
    ? await supabase.from("project_content").update({ value, updated_by: user.id }).eq("key", key).eq("updated_at", version).select("key").maybeSingle()
    : await supabase.from("project_content").insert({ key, value, updated_by: user.id }).select("key").single();
  if (result.error || !result.data) throw new Error("Project save failed or the record changed.");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/[locale]", "layout");
}
