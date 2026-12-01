import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import clipping from "polygon-clipping";

const read = async (name) => JSON.parse(await readFile(new URL("../../" + name, import.meta.url), "utf8"));
const rows = await read("data/doha-residential-plan.json");
const pricing = await read("docs/data/doha-hills-preliminary-pricing.json");
const cad = await read("data/doha-cad-review.json");

function inside([x, y], ring) {
  let found = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[ax, ay], [bx, by]] = [ring[i], ring[j]];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) found = !found;
  }
  return found;
}

test("all 71 plots have a region, an interior label, and keep their assigned rates", () => {
  assert.deepEqual(rows.map((row) => row.number), Array.from({ length: 71 }, (_, i) => i + 1));
  assert.deepEqual(Array.from({ length: 8 }, (_, i) => rows.filter((row) => row.block === i + 1).length), [9, 12, 7, 8, 9, 8, 8, 10]);
  for (const row of rows) {
    assert(inside(row.label, row.ring), "label of " + row.number);
    assert(row.ring.every(([x, y]) => x >= 0 && x <= 1600 && y >= 0 && y <= 1558));
    const original = pricing.plots[row.number - 1];
    assert.equal(row.tier, original.pricing_tier);
    assert.equal(row.rate, original.price_per_m2_sar);
    if (original.area_m2 !== null) assert.equal(row.area, original.area_m2);
  }
});

test("traced plots do not overlap and no number-and-area pair matches these DWG candidates", () => {
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
    assert.equal(clipping.intersection([rows[i].ring], [rows[j].ring]).length, 0, rows[i].number + " vs " + rows[j].number);
  }
  for (const file of cad) for (const row of rows) {
    assert(!file.parcels.some((candidate) => Number(candidate.numberLabels[0]) === row.number && parseFloat(candidate.areaLabels[0]) === row.area));
  }
});

test("recorded plot sums reconcile independently of the earlier estimate", () => {
  const hundredths = (plot) => Math.round(plot.area * 100);
  assert.equal(rows.reduce((sum, plot) => sum + hundredths(plot), 0), 5_469_390);
  assert.equal(rows.reduce((sum, plot) => sum + hundredths(plot) * plot.rate, 0), 17_902_741_200);
  assert.equal(pricing.reported_summary.estimated_total_sar - 179_027_412, 18);
  assert.equal(rows.filter((row) => row.block === 4).reduce((sum, row) => sum + hundredths(row), 0), 516_727);
});
