import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const plan = JSON.parse(await readFile(new URL("../../data/dhahban-architectural-plan.json", import.meta.url), "utf8"));
test("Dhahban reference plan has valid local geometry and schedule data", () => {
  assert.equal(plan.geographic, undefined);
  assert.equal(plan.regions.length, 21);
  assert.equal(new Set(plan.regions.map(r=>r.id)).size,21);
  assert.equal(plan.regions.find(r=>r.id==="station-outline").areaM2,20420.14);
  assert.equal(plan.regions.find(r=>r.id==="fuel-canopy").areaM2,1828.7);
  assert.equal(plan.regions.filter(r=>r.id.startsWith("drive-thru-")).length,5);
  for(const r of plan.regions) {
    assert.ok(r.label.every(Boolean));
    assert.ok(r.vertices.length>=3);
    for(const [x,y] of [...r.vertices,r.anchor]) assert.ok(x>=0 && y>=0 && x<=plan.view[0] && y<=plan.view[1],r.id);
  }
});
