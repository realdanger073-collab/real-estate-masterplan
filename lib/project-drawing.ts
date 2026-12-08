import type { PlanDrawing } from "@/data/local-project-plans";
import type { Position } from "@/lib/parcel-plan";
import type { FeatureCollection, Geometry } from "geojson";

function xy(text: string): Position[] {
  return text.trim().split(/\s+/).map(pair => pair.split(",").map(Number) as Position);
}

export function projectDrawing(plan: PlanDrawing & { geographic: NonNullable<PlanDrawing["geographic"]> }, language: 0 | 1) {
  const { corners } = plan.geographic;
  function point([x, y]: Position): Position {
    const u = x / plan.view[0];
    const v = y / plan.view[1];
    const weights = [(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v];
    return [0, 1].map(axis => corners.reduce((sum, p, index) => sum + p[axis] * weights[index], 0)) as Position;
  }
  const linework: FeatureCollection<GeoJSON.LineString> = {
    type: "FeatureCollection",
    features: (plan.linework ?? []).map(text => ({
      type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: xy(text).map(point) },
    })),
  };
  const sidewalks: FeatureCollection<GeoJSON.LineString> = {
    type: "FeatureCollection", features: (plan.sidewalkReference ?? []).map(text => ({
      type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: xy(text).map(point) },
    })),
  };
  const supplied = new Intl.NumberFormat(language === 0 ? "ar" : "en", { maximumFractionDigits: 2 });
  const features: FeatureCollection<Geometry> = {
    type: "FeatureCollection",
    features: plan.regions.flatMap((region, index) => {
      const area = region.areaM2 === undefined ? "" : supplied.format(region.areaM2) + (language === 0 ? " م²" : " m²");
      const facility = region.kind !== "facility" ? "" : region.symbol ?? (/garden|park/i.test(region.label[1]) ? "garden" : "service");
      // Only abbreviate the explicitly numbered drive-through units in the source drawing.
      const unit = plan.geographic.imagery === "local-engineering" && region.kind === "shop"
        ? /^Drive-thru unit ([0-9]+)$/.exec(region.label[1])?.[1] : undefined;
      const number = region.kind === "plot" ? region.number ?? "" : unit ?? "";
      const mapLabel = plan.geographic.imagery === "local-engineering" && /^(Station entry|Station exit)$/.test(region.label[1]) ? region.label[language].split(" ").slice(language === 0 ? 0 : 1).join(" ").split(" ")[0] : region.number ?? region.label[language];
      const properties = { index, kind: region.kind, area, label: mapLabel, number, pointOnly: !region.points,
        facility, commercial: region.kind === "plot" && /^Commercial/i.test(region.label[1]) };
      const label = { type: "Feature" as const, properties, geometry: { type: "Point" as const, coordinates: point(region.anchor) } };
      if (!region.points) return [label];
      const ring = xy(region.points).map(point);
      if (ring[0].some((coord, axis) => coord !== ring[ring.length - 1][axis])) ring.push(ring[0]);
      return [{ type: "Feature" as const, properties, geometry: { type: "Polygon" as const, coordinates: [ring] } }, label];
    }),
  };
  const lng = corners.map(p => p[0]);
  const lat = corners.map(p => p[1]);
  const bounds: [Position, Position] = [[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]];
  return { linework, sidewalks, features, bounds };
}
