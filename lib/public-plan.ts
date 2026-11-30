import "server-only";
import { createClient } from "@/lib/supabase/server";
import { DOHA_PROJECT, readApprovedShape, type Parcel } from "@/lib/parcel-plan";

const columns = "id,block_number,plot_number,area_m2,price,status,title,description,cover_image_url,gallery_images,geometry";
type RawParcel = Omit<Parcel, "geometry" | "metadata" | "project_key"> & { geometry: unknown; project_key?: string };

export function toParcel(row: RawParcel): Parcel {
  return {
    ...row,
    project_key: row.project_key ?? DOHA_PROJECT,
    area_m2: Number(row.area_m2),
    price: row.price === null ? null : Number(row.price),
    ...readApprovedShape(row.geometry),
  };
}

export async function getPublicPlan() {
  try {
    const supabase = await createClient();
    const rows: Parcel[] = [];
    const batch = 300;
    for (let offset = 0; ; offset += batch) {
      let result = await supabase.from("plots").select(columns + ",project_key")
        .eq("is_published", true).eq("is_demo", false).order("id").range(offset, offset + batch - 1);
      if (result.error?.code === "42703") {
        const legacy = await supabase.from("plots").select(columns)
          .eq("is_published", true).eq("is_demo", false).order("id").range(offset, offset + batch - 1);
        if (legacy.error) return { parcels: [], unavailable: true };
        rows.push(...(legacy.data as RawParcel[]).map(toParcel));
        if (legacy.data.length < batch) break;
        continue;
      }
      if (result.error) return { parcels: [], unavailable: true };
      const current = result.data as unknown as RawParcel[];
      rows.push(...current.map(toParcel));
      if (current.length < batch) break;
    }
    return { parcels: rows, unavailable: false };
  } catch {
    return { parcels: [], unavailable: true };
  }
}

export async function getSalesWhatsapp() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("project_content").select("value").eq("key", "site_profile").maybeSingle();
    return typeof data?.value?.whatsapp === "string" ? data.value.whatsapp : null;
  } catch {
    return null;
  }
}
