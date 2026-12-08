import "server-only";
import { createPublicClient } from "@/lib/supabase/server";
import { residentialPlots, type DohaPlot } from "@/lib/doha-residential";
import { isAwaedPublicPlanEnabled } from "@/lib/preview-site";

export async function getDohaPreviewEstimates(allowReferenceFallback = false): Promise<DohaPlot[] | null> {
  if (!isAwaedPublicPlanEnabled()) return null;
  try {
    const { data, error } = await createPublicClient().from("plots").select("plot_number,block_number,area_m2,price").eq("project_key", "doha-hills").eq("is_published", true).eq("is_demo", false);
    if (error || !Array.isArray(data) || data.length !== residentialPlots.length) return allowReferenceFallback ? residentialPlots : null;
    const index = new Map(data.map((row) => [String(row.plot_number), row]));
    return residentialPlots.map((reference) => {
      const row = index.get(String(reference.number));
      const area = Number(row?.area_m2);
      const price = row?.price == null ? NaN : Number(row.price);
      if (!row || String(row.block_number) !== String(reference.block) ||
          !Number.isFinite(area) || area <= 0 || !Number.isFinite(price) || price < 0) {
        throw new Error("Invalid preview estimate");
      }
      return {
        ...reference, area, areaHundredths: Math.round(area * 100),
        priceHalalas: Math.round(price * 100), rate: price / area,
      };
    });
  } catch {
    return allowReferenceFallback ? residentialPlots : null;
  }
}
