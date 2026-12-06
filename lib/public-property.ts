import { isBashayerPublic } from "./projects";
import { isBashayer } from "./project-visibility";
import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import { toParcel } from "./public-plan";
import type { ParcelStatus } from "./parcel-plan";
import { propertyIdPattern } from "./property-selection";

type Property = {
  id: string; title: string | null; plot_number: string; block_number: string;
  area_m2: number; price: number | null; status: ParcelStatus; geometry: unknown; project_key?: string;
  description: string | null; location_label: string | null; google_maps_url: string | null;
  cover_image_url: string | null; gallery_images: string[] | null;
};

export const getPublicProperty = cache(async (id: string): Promise<(Property & ReturnType<typeof toParcel>) | null> => {
  if (!propertyIdPattern.test(id) || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;
  const supabase = createPublicClient();
  const columns = "id,title,plot_number,block_number,area_m2,price,status,description,location_label,google_maps_url,cover_image_url,gallery_images,geometry";
  const read = (fields: string) => supabase.from("plots").select(fields).eq("id", id).eq("is_published", true).eq("is_demo", false).maybeSingle();
  let { data, error } = await read(columns + ",project_key");
  if (error?.code === "42703") ({ data, error } = await read(columns));
  if (error || !data) return null;
  const row = data as unknown as Property;
  if (isBashayer(row.project_key) && !(await isBashayerPublic())) return null;
  return { ...row, ...toParcel(row) };
});


export async function findSimilarProperties(plot: Pick<Property, "id" | "area_m2" | "price"> & { project_key: string }) {
  try {
    const supabase = createPublicClient();
    const area = Number(plot.area_m2);
    if (!(area > 0)) return [];
    const { data, error } = await supabase.from("plots").select("id,title,plot_number,block_number,area_m2,price,status")
      .eq("is_published", true).eq("is_demo", false).eq("project_key", plot.project_key).neq("id", plot.id)
      .gte("area_m2", area * .65).lte("area_m2", area * 1.35).order("area_m2").order("id").limit(100);
    if (error) return [];
    type Candidate = { id: string; title: string | null; plot_number: string; block_number: string; area_m2: number; price: number | null; status: ParcelStatus };
    const score = (row: Candidate) => {
      const areaDifference = Math.abs(Number(row.area_m2) - area) / area;
      const priceDifference = plot.price && row.price !== null ? Math.min(1, Math.abs(Number(row.price) - plot.price) / plot.price) : .25;
      return (row.status === "available" ? 0 : 1) + areaDifference + priceDifference * .5;
    };
    return (data as Candidate[]).sort((a, b) => score(a) - score(b) || a.id.localeCompare(b.id)).slice(0, 3);
  } catch {
    return [];
  }
}
