import { open } from "node:fs/promises";
import { isAbsolute } from "node:path";
import { headers } from "next/headers";
import { getLocalProjectPlan, type LocalPlan, type PlanDrawing, type PlanRegion } from "@/data/local-project-plans";
import { isAwaedPreview } from "./preview-site";
import siteFootprints from "@/data/preview-site-footprints.json";
import dhahbanArchitecturalPlan from "@/data/dhahban-architectural-plan.json";
import riwaReferenceGeometry from "@/data/riwa-reference-geometry.json";
import dohaImagery from "@/data/doha-map-imagery.json";

const projects = new Set(["dhahban", "al-bashayer", "riwa-1", "riwa-2"]);
const kinds = new Set(["boundary", "facility", "shop", "parking", "access", "component", "block", "plot"]);
const symbols = new Set(["mosque", "school", "health"]);
const fileLimit = 2 * 1024 * 1024;

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 400;
}

function bilingual(value: unknown): value is PlanRegion["label"] {
  return Array.isArray(value) && value.length === 2 && value.every(text);
}

function point(value: unknown, view: LocalPlan["view"]): value is PlanRegion["anchor"] {
  return Array.isArray(value) && value.length === 2 && value.every((n, i) =>
    typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= view[i]);
}

function vertices(value: unknown, view: LocalPlan["view"], minimum: number) {
  if (!Array.isArray(value) || value.length < minimum || value.length > 2500 || !value.every(p => point(p, view))) {
    return undefined;
  }
  return value.map(p => p.join(",")).join(" ");
}

function readRegion(row: unknown, view: LocalPlan["view"]): PlanRegion | undefined {
  if (!record(row) || !text(row.id) || !point(row.anchor, view) || !bilingual(row.label)
    || typeof row.kind !== "string" || !kinds.has(row.kind)) return;
  const points = row.vertices === undefined ? "" : vertices(row.vertices, view, 3);
  if (points === undefined || (row.kind === "boundary" && !points)) return;
  return {
    id: row.id,
    points,
    anchor: row.anchor,
    label: row.label,
    kind: row.kind as PlanRegion["kind"],
    ...(bilingual(row.source) && { source: row.source }),
    ...(bilingual(row.description) && { description: row.description }),
    ...(text(row.number) && { number: row.number }),
    ...(bilingual(row.dimensions) && { dimensions: row.dimensions }),
    ...(typeof row.areaM2 === "number" && Number.isFinite(row.areaM2) && row.areaM2 > 0 && { areaM2: row.areaM2 }),
    ...(typeof row.symbol === "string" && symbols.has(row.symbol) && { symbol: row.symbol as PlanRegion["symbol"] }),
  };
}

function readDrawing(value: unknown): PlanDrawing | undefined {
  if (!record(value) || !bilingual(value.source) || !bilingual(value.notice)
    || !point(value.view, [5000, 5000]) || value.view.some(n => n < 100)
    || !Array.isArray(value.regions) || value.regions.length === 0 || value.regions.length > 800) return;
  const view = value.view;
  const regions: PlanRegion[] = [];
  const ids = new Set<string>();
  for (const row of value.regions) {
    const region = readRegion(row, view);
    if (!region || !region.id || ids.has(region.id)) return;
    ids.add(region.id);
    regions.push(region);
  }
  const linework: string[] = [];
  if (value.linework !== undefined) {
    if (!Array.isArray(value.linework) || value.linework.length > 5000) return;
    for (const line of value.linework) {
      const points = vertices(line, view, 2);
      if (!points) return;
      linework.push(points);
    }
  }
  const placement = value.geographic;
  const geographic = record(placement) && (placement.imagery === "dhahban" || placement.imagery === "al-bashayer")
    && Array.isArray(placement.corners) && placement.corners.length === 4
    && placement.corners.every(p => Array.isArray(p) && p.length === 2
      && p.every(Number.isFinite) && p[0] >= 39 && p[0] <= 40 && p[1] >= 21 && p[1] <= 23)
    ? { imagery: placement.imagery, corners: placement.corners } as PlanDrawing["geographic"]
    : undefined;
  return { view, regions, source: value.source, notice: value.notice, linework, geographic };
}

function readPlan(value: unknown): LocalPlan | undefined {
  if (!record(value)) return;
  const drawing = readDrawing(value);
  if (!drawing) return;
  const reviewPosition = value.reviewPosition;
  return {
    ...drawing,
    survey: readDrawing(value.survey),
    ...(Array.isArray(reviewPosition) && reviewPosition.length === 2
      && reviewPosition.every(Number.isFinite)
      && Math.abs(reviewPosition[0]) <= 180 && Math.abs(reviewPosition[1]) < 85
      && { reviewPosition: reviewPosition as LocalPlan["reviewPosition"] }),
  };
}

export async function isPrivatePlanReview() {
  if (process.env.NODE_ENV !== "development" || process.env.AWAED_LOCAL_CAD_PREVIEW !== "1"
    || process.env.NEXT_PUBLIC_SITE_URL !== "http://127.0.0.1:13100") return false;
  const request = await headers();
  const host = request.get("host");
  // Next's development rewrite can use localhost while retaining the incoming loopback host.
  return host === "127.0.0.1:13100"
    || (host === "localhost:13100" && request.get("x-forwarded-host") === "127.0.0.1:13100");
}

export function getPreviewProjectLocation(key: string): [number, number] | undefined {
  if (!isAwaedPreview() || key === "al-bashayer") return;
  const footprints: Record<string, unknown> = siteFootprints;
  const corners = key === "doha-hills" ? dohaImagery.plan.coordinates : readDrawing(footprints[key])?.geographic?.corners;
  if (corners) return [
    corners.reduce((sum, [x]) => sum + x, 0) / corners.length,
    corners.reduce((sum, [, y]) => sum + y, 0) / corners.length,
  ];
}

export async function getPreviewProjectPlan(key?: string) {
  if (!isAwaedPreview()) return;
  const schematic = getLocalProjectPlan(key);
  const footprint = key === "dhahban" ? readDrawing(dhahbanArchitecturalPlan) : undefined;
  const riwa = key === "riwa-1" || key === "riwa-2" ? riwaReferenceGeometry[key] : undefined;
  if (riwa && schematic && riwa.view.every((n, i) => n === schematic.view[i])) {
    const features = riwa.regions.map(row => readRegion(row, schematic.view));
    if (features.every((region): region is PlanRegion => Boolean(region))) {
      const notice: PlanDrawing["notice"] = [
        "مخطط تفاعلي مرجعي؛ أرقام القطع ومساحاتها من اللوحة الأصلية. الحدود قيد الاعتماد المساحي. التسجيل رغبة شراء فقط.",
        "Reference interactive plan; plot numbers and areas are transcribed from the original poster. Boundaries are subject to survey approval. Purchase-interest registration only.",
      ];
      const roads = riwa.roads.filter(row => bilingual(row.label)).map(row => ({ path: row.path, width: row.width, label: [row.label[0], row.label[1]] as const }));
      const totalArea = key === "riwa-1" ? 514174.45 : 552651.24;
      const base = schematic.regions.map(region => region.kind === "boundary" ? { ...region, areaM2: totalArea } : region);
      return { ...schematic, notice, regions: [...base.filter(r => r.kind === "boundary"), ...features.filter(r => r.kind === "block"), ...features.filter(r => r.kind === "plot"), ...base.filter(r => r.kind !== "boundary")], roads: [...(schematic.roads ?? []).filter(road => road.label?.[1] !== "20 m road"), ...roads.filter(road => road.label[1] === "20 m road")] };
    }
  }
  // The supplied architectural sheet is not georeferenced; keep the local coordinates.
  const fallback: LocalPlan | undefined = footprint ?? schematic;
  const filename = process.env.AWAED_PRIVATE_PLAN_FILE;
  if (!key || !projects.has(key) || !filename || !isAbsolute(filename) || !await isPrivatePlanReview()) return fallback;
  try {
    const file = await open(filename, "r");
    try {
      const stat = await file.stat();
      if (!stat.isFile() || stat.size > fileLimit) return fallback;
      const dataset: unknown = JSON.parse(await file.readFile("utf8"));
      const plan = record(dataset) ? readPlan(dataset[key]) : undefined;
      if (!plan) return fallback;
      if (key === "al-bashayer") {
        // The architectural geometry is usable in local coordinates while survey control is pending.
        return { ...plan, notice: schematic?.notice ?? plan.notice, geographic: undefined, reviewPosition: undefined, survey: undefined };
      }
      if (schematic && plan.view.every((n, i) => n === schematic.view[i])) {
        return { ...plan, notice: schematic.notice, roads: schematic.roads };
      }
      return { ...plan, notice: schematic?.notice ?? plan.notice };
    } finally {
      await file.close();
    }
  } catch {
    return fallback;
  }
}
