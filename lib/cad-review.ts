import { object, type Position } from "./parcel-plan";

export type CadParcel = { id: number; plot: string; block: string; area: string; ring: Position[]; label: Position };

function innerLabel(ring: Position[]): Position {
  const ys = ring.map((point) => point[1]);
  const y = (Math.min(...ys) + Math.max(...ys)) / 2;
  const intersections = ring.slice(1).flatMap(([x2, y2], index) => {
    const [x1, y1] = ring[index];
    return (y1 > y) !== (y2 > y) ? [x1 + (x2 - x1) * ((y - y1) / (y2 - y1))] : [];
  }).sort((a, b) => a - b);
  let width = 0;
  let point = ring[0];
  for (let index = 0; index + 1 < intersections.length; index += 2) {
    const [left, right] = intersections.slice(index, index + 2);
    if (right - left > width) {
      width = right - left;
      point = [(right + left) / 2, y];
    }
  }
  return point;
}

export function readCadReview(raw: string): CadParcel[] {
  if (raw.length > 2_000_000) throw new Error("File too large");
  const source = object(JSON.parse(raw));
  const rows = source?.parcels;
  if (!Array.isArray(rows) || rows.length > 1000) throw new Error("Invalid review");
  const singleLabel = (value: unknown) => Array.isArray(value) && value.length === 1 && typeof value[0] === "string" ? value[0].slice(0, 50) : "";
  const parcels = rows.flatMap((input): CadParcel[] => {
    const row = object(input);
    const plot = singleLabel(row?.numberLabels);
    const block = singleLabel(row?.blockLabels);
    const ring = row?.ring;
    if (!row || typeof row.handle !== "number" || !plot || !block || !Array.isArray(ring) || ring.length < 4 || ring.length > 1000) return [];
    if (!ring.every((point) => Array.isArray(point) && point.length === 2 && point.every((coord) => typeof coord === "number" && Number.isFinite(coord) && Math.abs(coord) < 1e8))) return [];
    if (ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1]) return [];
    return [{ id: row.handle, plot, block, area: singleLabel(row.areaLabels), ring, label: innerLabel(ring) }];
  });
  const counts = new Map<string, number>();
  for (const row of parcels) {
    const key = JSON.stringify([row.block, row.plot]);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return parcels.filter((row) => counts.get(JSON.stringify([row.block, row.plot])) === 1);
}
