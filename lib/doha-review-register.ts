import "server-only";
import { residentialPlots } from "@/lib/doha-residential";

const observedCalculatedAreas: Partial<Record<number, number>> = { 26: 812, 28: 736, 31: 712, 32: 722, 34: 724 };
const baladyIds: Partial<Record<number, string>> = { 32: "130888803", 34: "88236816" };

export const dohaReviewRows = residentialPlots.map((row) => ({
  number: row.number, block: row.block, sourceArea: row.area,
  source: "reference_image_2026-11-29", cityPlanCandidate: "722 ج / س",
  dwgMatch: "no_number_and_area_match_in_audited_candidates",
  officialVerification: observedCalculatedAreas[row.number] ? "number_and_residential_use_seen_official_area_missing" : "pending",
  officialArea: null, officialGeometry: null,
  baladyCalculatedArea: observedCalculatedAreas[row.number] ?? null,
  calculatedAreaDifference: observedCalculatedAreas[row.number] ? Math.round((observedCalculatedAreas[row.number]! - row.area) * 100) / 100 : null,
  baladyLandUse: observedCalculatedAreas[row.number] ? "residential" : null,
  baladyParcelId: baladyIds[row.number] ?? null,
  sideLengths: null, streetWidths: null, landUse: null, facilities: null,
}));
