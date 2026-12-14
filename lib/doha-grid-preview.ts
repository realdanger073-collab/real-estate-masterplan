import source from "@/data/doha-engineer-grid-preview.json";
import imagery from "@/data/doha-map-imagery.json";

// Never enable this provisional adjustment on the official site.
export const engineerGridPreviewEnabled =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() === "https://awaed-real-estate-preview.realdanger073.workers.dev";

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
