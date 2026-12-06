import { isBashayerPublic } from "./projects";
import { isBashayer } from "./project-visibility";
import "server-only";
import { normalizeSalesPhone, primarySalesPhone } from "@/lib/sales-contacts";
import { createPublicClient } from "@/lib/supabase/server";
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

export async function getPublicPlan(project?: string) {
  try {
    const supabase = createPublicClient();
    const rows: Parcel[] = [];
    const batch = 300;
    const read = (fields: string, offset: number, scope?: string) => {
      const query = supabase.from("plots").select(fields).eq("is_published", true).eq("is_demo", false);
      return (scope ? query.eq("project_key", scope) : query).order("id").range(offset, offset + batch - 1);
    };
    for (let offset = 0; ; offset += batch) {
      const result = await read(columns + ",project_key", offset, project);
      if (result.error?.code === "42703") {
        if (project && project !== DOHA_PROJECT) return { parcels: [], unavailable: true };
        const legacy = await read(columns, offset);
        if (legacy.error) return { parcels: [], unavailable: true };
        rows.push(...(legacy.data as unknown as RawParcel[]).map(toParcel));
        if (legacy.data.length < batch) break;
        continue;
      }
      if (result.error) return { parcels: [], unavailable: true };
      const current = result.data as unknown as RawParcel[];
      rows.push(...current.map(toParcel));
      if (current.length < batch) break;
    }
    const showBashayer = rows.some(row => isBashayer(row.project_key)) && await isBashayerPublic();
    return { parcels: rows.filter(row => !isBashayer(row.project_key) || showBashayer), unavailable: false };
  } catch {
    return { parcels: [], unavailable: true };
  }
}

export async function getSalesWhatsapp() {
  try {
    const supabase = createPublicClient();
    const { data } = await supabase.from("project_content").select("value").eq("key", "site_profile").maybeSingle();
    const configured = typeof data?.value?.whatsapp === "string" ? data.value.whatsapp : "";
    return normalizeSalesPhone(configured) || normalizeSalesPhone(primarySalesPhone);
  } catch {
    return normalizeSalesPhone(primarySalesPhone);
  }
}

export async function getTransactionRates() {
  try {
    const {data} = await createPublicClient().from("project_content").select("value").eq("key","site_profile").maybeSingle();
    const rate = (key:string): number|null => {
      const value = data?.value?.[key];
      return typeof value === "string" && /^\d{1,3}(\.\d{1,2})?$/.test(value) && Number(value)<=100 ? Number(value) : null;
    };
    return {brokerage:rate("brokerage_rate"),vat:rate("brokerage_vat_rate"),transfer:rate("transfer_tax_rate")};
  } catch { return {brokerage:null,vat:null,transfer:null}; }
}
