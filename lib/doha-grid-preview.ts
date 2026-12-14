import source from "@/data/doha-engineer-grid-preview.json";
import imagery from "@/data/doha-map-imagery.json";

// Owner confirms the source plan is approved; the derived geographic alignment remains approximate.
export const engineerGridPreviewEnabled =
  ["https://awaedreal.sa", "https://www.awaedreal.sa", "https://awaed-real-estate-preview.realdanger073.workers.dev"].includes(process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "");

export function translateDohaPosition(point: readonly number[]): [number, number] {
  if (!engineerGridPreviewEnabled) return [point[0], point[1]];
  return [point[0] + source.deltaLongitude, point[1] + source.deltaLatitude];
}

export const dohaMapImagery = {
  ...imagery,
  plan: { ...imagery.plan, coordinates: imagery.plan.coordinates.map(translateDohaPosition) },
};

export function engineerRecordedArea(plotNumber: number): number | undefined {
  return engineerGridPreviewEnabled ? source.recordedResidentialAreasM2[plotNumber - 1] : undefined;
}
