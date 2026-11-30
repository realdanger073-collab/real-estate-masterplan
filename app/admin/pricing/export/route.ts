import { requireAdmin } from "@/lib/supabase/admin";
import inventory from "@/docs/data/doha-hills-preliminary-pricing.json";

export async function GET() {
  await requireAdmin();
  const headings = "project,plot_number,tier,preliminary_sar_per_m2,area_m2,preliminary_plot_sar,sale_status,approval";
  const lines = inventory.plots.map((plot) => {
    const estimated = plot.area_m2 === null ? "" : (Math.round(plot.area_m2 * 1000) * plot.price_per_m2_sar / 1000).toFixed(2);
    return ["doha-hills", plot.plot_number, plot.pricing_tier, plot.price_per_m2_sar, plot.area_m2 ?? "", estimated, "", "pending_final_review"].join(",");
  });
  return new Response([headings, ...lines].join("\r\n"), {
    headers: { "Cache-Control": "private, no-store", "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="doha-hills-preliminary-pricing.csv"', "X-Content-Type-Options": "nosniff" },
  });
}
