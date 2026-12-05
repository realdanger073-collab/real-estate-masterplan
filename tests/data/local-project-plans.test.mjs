import assert from "node:assert/strict";
import { test } from "node:test";
import clipping from "polygon-clipping";
import { localProjectPlans } from "../../data/local-project-plans.ts";

function contains([x, y], ring) {
  let inside = false;
  for (let a = 0, b = ring.length - 1; a < ring.length; b = a++) {
    const [ax, ay] = ring[a];
    const [bx, by] = ring[b];
    if ((ay > y) !== (by > y) && x < ax + ((bx - ax) * (y - ay)) / (by - ay)) {
      inside = !inside;
    }
  }
  return inside;
}

test("reference drawings keep their labels inside their polygons and units and amenities separated", () => {
  for (const [key, plan] of Object.entries(localProjectPlans)) {
    const polygons = [];
    for (const region of plan.regions) {
      const ring = region.points.split(/\s+/).map(point => point.split(",").map(Number));
      const name = `${key}: ${region.label[1]}`;
      assert(ring.length >= 3, name);
      assert(ring.every(([x, y]) => x >= 0 && y >= 0 && x <= plan.view[0] && y <= plan.view[1]), name);
      assert(contains(region.anchor, ring), name);
      ring.push(ring[0]);
      if (region.kind !== "boundary") polygons.push({ name, ring });
    }
    for (let i = 0; i < polygons.length; i++) {
      for (let j = i + 1; j < polygons.length; j++) {
        const a = polygons[i];
        const b = polygons[j];
        assert.equal(clipping.intersection([a.ring], [b.ring]).length, 0, `${a.name} overlaps ${b.name}`);
      }
    }
  }
});
