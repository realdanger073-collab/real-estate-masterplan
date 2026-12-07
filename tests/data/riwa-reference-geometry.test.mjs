import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const plans = JSON.parse(await readFile(new URL("../../data/riwa-reference-geometry.json", import.meta.url), "utf8"));
test("Riwa preview geometry contains source-matched block and plot counts and no valuations", () => {
  for (const [key, blocks, plots, verified] of [["riwa-1", 27, 278, 278], ["riwa-2", 37, 404, 404]]) {
    const plan = plans[key];
    const rs = plan.regions;
    const bs = rs.filter(r => r.kind === "block");
    const ps = rs.filter(r => r.kind === "plot");
    assert.equal(bs.length, blocks);
    assert.equal(ps.length, plots);
    assert.equal(ps.filter(r => r.number).length, verified);
    assert.equal(new Set(rs.map(r => r.id)).size, rs.length);
    assert.equal(new Set(ps.filter(r => r.number).map(r => r.number)).size, verified);
    assert.deepEqual(ps.map(r => Number(r.number)).sort((a,b) => a-b), Array.from({length: plots}, (_,i) => i+1));
    assert.ok(ps.every(r => Number.isFinite(r.areaM2) && r.areaM2 > 0));
    assert.equal(ps.filter(r => r.label[1].startsWith("Commercial")).length, key === "riwa-1" ? 42 : 30);
    assert.ok(plan.roads.length >= 15);
    for (const r of rs) {
      assert.ok(r.vertices.length >= 3);
      assert.ok([...r.vertices, r.anchor].every(([x,y]) => Number.isFinite(x) && Number.isFinite(y) && x >= 0 && y >= 0 && x <= plan.view[0] && y <= plan.view[1]));
      assert.ok(r.label.length === 2);
      assert.ok(!Object.keys(r).some(k => /price|valuation|availability|status/i.test(k)));
    }
    for (const b of bs) {
      const expected = Number(b.description[1].match(/; (\d+) plots/)[1]);
      const members = ps.filter(r => r.id.startsWith(key.replace("riwa-", "r") + "-cell-" + b.number + "-"));
      assert.equal(members.length, expected);
      assert.ok(Math.abs(members.reduce((sum, r) => sum + r.areaM2, 0) - b.areaM2) <= 0.15, `${key} block ${b.number}: source areas do not reconcile`);
      assert.ok(b.areaM2 > 0);
    }
  }
});
