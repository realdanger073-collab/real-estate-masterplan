import polygonClipping from "polygon-clipping";
import { DOHA_PROJECT, DOHA_REFERENCE, isProjectKey, object, readMetadata, type ParcelGeometry, type ParcelMetadata, type Position } from "./parcel-plan";

type Polygon = Position[][];
type ApprovedFeature = {
  type: "Feature";
  properties: ParcelMetadata & { verified_wgs84: true };
  geometry: ParcelGeometry;
};
export type ImportParcel = { block: string; number: string; feature: ApprovedFeature };
const epsilon = 1e-14;

function ringArea(ring: Position[]) {
  const [x, y] = ring[0];
  return ring.slice(1).reduce((acc, point, i) =>
    acc + (ring[i][0] - x) * (point[1] - y) - (point[0] - x) * (ring[i][1] - y), 0) / 2;
}

function crosses(a: Position, b: Position, c: Position, d: Position) {
  const orient = (p: Position, q: Position, r: Position) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const on = (p: Position, q: Position, r: Position) => r[0] >= Math.min(p[0], q[0]) && r[0] <= Math.max(p[0], q[0]) && r[1] >= Math.min(p[1], q[1]) && r[1] <= Math.max(p[1], q[1]);
  const sides = [orient(a, b, c), orient(a, b, d), orient(c, d, a), orient(c, d, b)];
  return sides[0] * sides[1] < 0 && sides[2] * sides[3] < 0 ||
    (sides[0] === 0 && on(a, b, c)) || (sides[1] === 0 && on(a, b, d)) ||
    (sides[2] === 0 && on(c, d, a)) || (sides[3] === 0 && on(c, d, b));
}

function overlaps(a: Polygon[], b: Polygon[]) {
  return polygonClipping.intersection(a, b).some(poly =>
    Math.abs(ringArea(poly[0])) - poly.slice(1).reduce((sum, hole) => sum + Math.abs(ringArea(hole)), 0) > epsilon);
}

function checkRing(raw: unknown, project: string): Position[] {
  if (!Array.isArray(raw) || raw.length < 4 || raw.length > 1000) throw new Error("تتطلب كل حلقة مغلقة من 4 إلى 1000 موضع.");
  const ring: Position[] = raw.map(point => {
    if (!Array.isArray(point) || point.length !== 2 || typeof point[0] !== "number" || typeof point[1] !== "number"
      || !Number.isFinite(point[0]) || !Number.isFinite(point[1]) || Math.abs(point[0]) > 180 || Math.abs(point[1]) > 90) {
      throw new Error("استخدم WGS84 بترتيب [longitude, latitude] دون إحداثيات مسقطة.");
    }
    if (project === DOHA_PROJECT && (Math.abs(point[0] - DOHA_REFERENCE.lng) > 0.15 || Math.abs(point[1] - DOHA_REFERENCE.lat) > 0.15)) {
      throw new Error("حدود خارج نطاق المراجعة حول الموقع المرجعي للدوحة هيلز.");
    }
    return [point[0], point[1]];
  });
  if (ring[0][0] !== ring.at(-1)?.[0] || ring[0][1] !== ring.at(-1)?.[1] || Math.abs(ringArea(ring)) <= epsilon) {
    throw new Error("الحلقة مفتوحة أو مساحتها صفر.");
  }
  if (new Set(ring.slice(0, -1).map(point => JSON.stringify(point))).size !== ring.length - 1) {
    throw new Error("أحد رؤوس الحلقة مكرر.");
  }
  for (let i = 0; i < ring.length - 1; i++) {
    for (let j = i + 2; j < ring.length - 1; j++) {
      if (i === 0 && j === ring.length - 2) continue;
      if (crosses(ring[i], ring[i + 1], ring[j], ring[j + 1])) throw new Error("إحدى الحلقات تتقاطع مع نفسها.");
    }
  }
  return ring;
}

function checkGeometry(value: unknown, project: string): ParcelGeometry {
  const shape = object(value);
  if (!Array.isArray(shape?.coordinates) || (shape.type !== "Polygon" && shape.type !== "MultiPolygon")) throw new Error("تُقبل حدود Polygon وMultiPolygon فقط.");
  const raw = shape.type === "Polygon" ? [shape.coordinates] : shape.coordinates;
  if (!raw.length || raw.length > 20) throw new Error("عدد أجزاء الحدود غير مدعوم.");
  const polygons = raw.map(poly => {
    if (!Array.isArray(poly) || !poly.length || poly.length > 20) throw new Error("عدد حلقات القطعة غير مدعوم.");
    const rings = poly.map(ring => checkRing(ring, project));
    for (let i = 1; i < rings.length; i++) {
      if (polygonClipping.difference([rings[i]], [rings[0]]).length) throw new Error("فتحة تقع خارج محيط القطعة.");
      for (let j = 0; j < i; j++) {
        const outer = rings[j];
        if (rings[i].slice(1).some((point, k) => outer.slice(1).some((end, m) => crosses(rings[i][k], point, outer[m], end)))) {
          throw new Error("حلقات الحدود تتلامس أو تتقاطع بصورة غير صالحة.");
        }
        if (j > 0 && overlaps([[rings[i]]], [[outer]])) throw new Error("فتحات الحدود متداخلة.");
      }
    }
    return rings;
  });
  polygons.forEach((polygon, i) => {
    if (polygons.slice(0, i).some(previous => overlaps([previous], [polygon]))) throw new Error("أجزاء القطعة متداخلة.");
  });
  return shape.type === "Polygon" ? { type: "Polygon", coordinates: polygons[0] } : { type: "MultiPolygon", coordinates: polygons };
}

type ShapeEntry = { label: string; geometry: ParcelGeometry };
function bounds(polygons: Polygon[]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const polygon of polygons) for (const [x, y] of polygon[0]) {
    minX = Math.min(minX, x); minY = Math.min(minY, y);
    maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY };
}

export function checkParcelOverlaps(shapes: ShapeEntry[]) {
  const entries = shapes.map(({ label, geometry }) => {
    const coords = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
    return { label, coords, ...bounds(coords) };
  }).sort((a, b) => a.minX - b.minX);
  entries.forEach((entry, i) => {
    for (let j = i + 1; j < entries.length && entries[j].minX < entry.maxX; j++) {
      const other = entries[j];
      if (other.minY < entry.maxY && entry.minY < other.maxY && overlaps(entry.coords, other.coords)) {
        throw new Error(`تداخل مساحة القطعتين ${entry.label} و${other.label}.`);
      }
    }
  });
}

export function parsePlanImport(raw: string, project: string): ImportParcel[] {
  if (!isProjectKey(project) || raw.length > 300_000) throw new Error("تحقق من معرّف المشروع وحجم الملف.");
  let collection: Record<string, unknown> | null;
  try { collection = object(JSON.parse(raw)); } catch { throw new Error("صيغة JSON غير صالحة."); }
  if (collection?.type !== "FeatureCollection" || "crs" in collection || !Array.isArray(collection.features) || !collection.features.length || collection.features.length > 450) {
    throw new Error("الملف يجب أن يكون FeatureCollection وفق RFC 7946، يضم حتى 450 قطعة دون تعريف CRS بديل.");
  }
  const seen = new Set<string>();
  const parcels = collection.features.map(entry => {
    const item = object(entry);
    const props = object(item?.properties);
    const block = typeof props?.block_number === "string" ? props.block_number.trim() : "";
    const number = typeof props?.plot_number === "string" ? props.plot_number.trim() : "";
    if (item?.type !== "Feature" || !block || !number || block.length > 40 || number.length > 40 || /[\x00-\x1f\x7f]/.test(block + number)) {
      throw new Error("كل قطعة تحتاج إلى block_number وplot_number كنصين.");
    }
    const identity = JSON.stringify([block, number]);
    if (seen.has(identity)) throw new Error(`رقم مكرر في الملف: ${block} / ${number}.`);
    seen.add(identity);
    const feature: ApprovedFeature = {
      type: "Feature", properties: { ...readMetadata(props), verified_wgs84: true },
      geometry: checkGeometry(item.geometry, project),
    };
    return { block, number, feature };
  });
  checkParcelOverlaps(parcels.map(parcel => ({ label: `${parcel.block}/${parcel.number}`, geometry: parcel.feature.geometry })));
  return parcels;
}
