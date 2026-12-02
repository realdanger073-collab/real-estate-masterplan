import { requireAdmin } from "@/lib/supabase/admin";
import { isAwaedPreview } from "@/lib/preview-site";
import { dohaReviewRows } from "@/lib/doha-review-register";

export async function GET() {
  await requireAdmin();
  if (!isAwaedPreview()) return new Response(null, { status: 404 });
  const fields = ["number","block","sourceArea","source","cityPlanCandidate","dwgMatch","officialVerification","officialArea","officialGeometry","baladyCalculatedArea","calculatedAreaDifference","baladyLandUse","sideLengths","streetWidths","landUse","facilities","baladyParcelId"] as const;
  const lines = dohaReviewRows.map((row) => fields.map((field) => row[field] ?? "").join(","));
  return new Response([fields.join(","), ...lines].join("\r\n"), {headers: {
    "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="doha-geometric-reconciliation.csv"', "Cache-Control": "private, no-store",
  }});
}
