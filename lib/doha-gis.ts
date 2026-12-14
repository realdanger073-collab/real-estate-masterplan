import source from "@/data/doha-gis-722.json";
import { dohaMapImagery as imagery, engineerGridPreviewEnabled, translateDohaPosition } from "@/lib/doha-grid-preview";

export type GISPosition = [number, number];
type LandUse = "residential" | "garden" | "mosque" | "kindergarten" | "commercial";
type GISFeature = {
  type: "Feature";
  id: string;
  properties: { land_use: LandUse; plot_number?: number; source_area_m2: number; label: GISPosition; source_crs: string; approval_status: string; source_block_number?: number; source_street_width_m?: number; source_frontage_length_m?: number };
  geometry: { type: "Polygon"; coordinates: GISPosition[][] };
};
const features = (source.features as GISFeature[]).map((feature): GISFeature => engineerGridPreviewEnabled ? ({ ...feature, properties: { ...feature.properties, label: translateDohaPosition(feature.properties.label) }, geometry: { ...feature.geometry, coordinates: feature.geometry.coordinates.map(ring => ring.map(translateDohaPosition)) } }) : feature);
export const gisPlots = new Map(features.filter(f => f.properties.land_use === "residential").map(f => [f.properties.plot_number!, f]));
export const gisFacilities = features.filter(f => f.properties.land_use !== "residential");
export const facilityStyle = {
  garden: { layer: "Garden", ar: "حديقة", en: "Garden", color: "#599C80" },
  mosque: { layer: "Mosques", ar: "مسجد", en: "Mosque", color: "#819D9C" },
  kindergarten: { layer: "Kindergarten", ar: "رياض أطفال", en: "Kindergarten", color: "#C87998" },
  commercial: { layer: "Commercial", ar: "مركز تجاري", en: "Commercial center", color: "#C87998" },
} as const;
export function styleForFacility(feature: GISFeature) {
  const use = feature.properties.land_use;
  if (use === "residential") throw new Error("Expected facility");
  return facilityStyle[use];
}
// Invert the existing image affine frame. Keep the road and reference-image frame unchanged.
export function toPlanPixel([lon, lat]: GISPosition): GISPosition {
  const [a,b,,d] = imagery.plan.coordinates;
  const x = lon-a[0], y = lat-a[1], ux = b[0]-a[0], uy = b[1]-a[1], vx = d[0]-a[0], vy = d[1]-a[1];
  const det = ux*vy-uy*vx;
  return [(x*vy-y*vx)/det*1600, (ux*y-uy*x)/det*1558];
}
