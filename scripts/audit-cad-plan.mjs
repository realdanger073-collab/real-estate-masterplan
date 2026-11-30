import { readFileSync, writeFileSync } from "node:fs";
import polygonClipping from "polygon-clipping";

const [source, target, blockLayer, blockNumberLayer] = process.argv.slice(2);
if (!source || !target || !blockLayer || !blockNumberLayer) {
  console.error("Usage: node scripts/audit-cad-plan.mjs dwgread.json report.json block-layer block-number-layer");
  process.exit(1);
}
const drawing = JSON.parse(readFileSync(source, "utf8"));
const entities = drawing.OBJECTS;
const layers = new Map(entities.filter(item => item.object === "LAYER").map(item => [item.handle.at(-1), item.name]));
const layerOf = item => layers.get(item.layer?.at(-1));
const closed = item => (item.flag & 512) !== 0 ||
  (item.points[0][0] === item.points.at(-1)[0] && item.points[0][1] === item.points.at(-1)[1]);
function polygons(...names) {
  return entities.filter(item => names.includes(layerOf(item)) && item.entity === "LWPOLYLINE" && item.points?.length >= 3 && closed(item)).map(item => {
    const ring = item.points.map(point => point.slice(0, 2));
    if (ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1]) ring.push(ring[0]);
    return { handle: item.handle.at(-1), layer: layerOf(item), ring, rawVertices: item.points, bulges: item.bulges ?? null };
  });
}
function labels(layer, pattern) {
  return entities.filter(item => layerOf(item) === layer && ["TEXT", "MTEXT"].includes(item.entity))
    .flatMap(item => {
      const raw = item.text || item.text_value;
      const point = item.ins_pt || item.insertion_pt;
      return typeof raw === "string" && pattern.test(raw) && Array.isArray(point) ? [{ raw: raw.trim(), point }] : [];
    });
}
function contains([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) inside = !inside;
  }
  return inside;
}
function area(ring) {
  const [x, y] = ring[0];
  return Math.abs(ring.slice(1).reduce((sum, [a,b], i) =>
    sum + (ring[i][0] - x) * (b - y) - (a - x) * (ring[i][1] - y), 0)) / 2;
}
const numbers = labels("NUMBER", /^\s*\d+\s*$/);
const areas = labels("area", /^\s*\d+(?:\.\d+)?\s*m²\s*$/i);
const blocks = polygons(blockLayer);
const blockNumbers = labels(blockNumberLayer, /^\s*\d+\s*$/);
const blockCandidates = blocks.map(block => ({ ...block, labels: blockNumbers.filter(label => contains(label.point, block.ring)).map(label => label.raw) }));
const candidates = polygons("LAND", "Commercial").map(parcel => {
  const numberLabels = numbers.filter(label => contains(label.point, parcel.ring));
  const areaLabels = areas.filter(label => contains(label.point, parcel.ring));
  const blockLabels = numberLabels.length === 1 ? blockCandidates.filter(block => contains(numberLabels[0].point, block.ring)).flatMap(block => block.labels) : [];
  const xs = parcel.ring.map(point => point[0]), ys = parcel.ring.map(point => point[1]);
  return {
    ...parcel, numberLabels: numberLabels.map(label => label.raw), areaLabels: areaLabels.map(label => label.raw),
    blockLabels: [...new Set(blockLabels)], bbox: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
  };
});
const identities = new Map();
for (const candidate of candidates) {
  if (candidate.blockLabels.length !== 1 || candidate.numberLabels.length !== 1) continue;
  const key = candidate.blockLabels[0] + "/" + candidate.numberLabels[0];
  identities.set(key, (identities.get(key) ?? 0) + 1);
}
const overlapPairs = [];
for (let i = 0; i < candidates.length; i++) {
  const a = candidates[i];
  for (let j = i + 1; j < candidates.length; j++) {
    const b = candidates[j];
    if (a.bbox[0] >= b.bbox[2] || b.bbox[0] >= a.bbox[2] || a.bbox[1] >= b.bbox[3] || b.bbox[1] >= a.bbox[3]) continue;
    try {
      const clipped = polygonClipping.intersection([a.ring], [b.ring]);
      if (clipped.some(poly => area(poly[0]) - poly.slice(1).reduce((sum, ring) => sum + area(ring), 0) > 0.01)) {
        overlapPairs.push({ a: a.handle, b: b.handle, reason: "chord_approximation" });
      }
    } catch {
      overlapPairs.push({ a: a.handle, b: b.handle, reason: "needs_CAD_review" });
    }
  }
}
const deed = entities.filter(item => layerOf(item) === "Deed" && item.entity === "LWPOLYLINE")
  .map(item => ({ handle: item.handle.at(-1), flag: item.flag, points: item.points, bulges: item.bulges ?? null }));
const summary = {
  coordinateSystem: "unverified native CAD XY; not WGS84",
  drawingUnitCode: drawing.HEADER.INSUNITS, sourceBounds: [drawing.HEADER.EXTMIN, drawing.HEADER.EXTMAX],
  deedEntities: deed.length, numberLabels: numbers.length, closedParcelCandidates: candidates.length,
  closedBlockCandidates: blocks.length, uniqueMatchedBlockNumber: [...identities.values()].filter(count => count === 1).length,
  candidatesWithBlockNumberAndArea: candidates.filter(item => item.blockLabels.length === 1 && item.numberLabels.length === 1 && item.areaLabels.length === 1).length,
  repeatedBlockNumberKeys: [...identities.values()].filter(count => count > 1).length, chordOverlapPairs: overlapPairs.length,
};
writeFileSync(target, JSON.stringify({ summary, deed, blocks: blockCandidates, parcels: candidates, overlapPairs }));
console.log(JSON.stringify(summary));
