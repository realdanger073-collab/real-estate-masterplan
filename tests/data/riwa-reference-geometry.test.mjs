import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const plans = JSON.parse(await readFile(new URL("../../data/riwa-reference-geometry.json", import.meta.url), "utf8"));
test("Riwa preview geometry contains source-matched block and plot counts and no valuations", () => {
  for (const [key, blocks, plots, verified] of [["riwa-1", 27, 278, 41], ["riwa-2", 37, 404, 28]]) {
    const plan = plans[key];
    const rs = plan.regions;
    const bs = rs.filter(r => r.kind === "block");
    const ps = rs.filter(r => r.kind === "plot");
    assert.equal(bs.length, blocks);
    assert.equal(ps.length, plots);
    assert.equal(ps.filter(r => r.number).length, verified);
    assert.equal(new Set(rs.map(r => r.id)).size, rs.length);
    assert.equal(new Set(ps.filter(r => r.number).map(r => r.number)).size, verified);
    assert.ok(plan.roads.length >= 15);
    for (const r of rs) {
      assert.ok(r.vertices.length >= 3);
      assert.ok([...r.vertices, r.anchor].every(([x,y]) => Number.isFinite(x) && Number.isFinite(y) && x >= 0 && y >= 0 && x <= plan.view[0] && y <= plan.view[1]));
      assert.ok(r.label.length === 2);
      assert.ok(!Object.keys(r).some(k => /price|valuation|availability|status/i.test(k)));
    }
    for (const b of bs) {
      const expected = Number(b.description[1].match(/; (\d+) plots/)[1]);
      assert.equal(ps.filter(r => r.id.startsWith(key.replace("riwa-", "r") + "-cell-" + b.number + "-")).length, expected);
      assert.ok(b.areaM2 > 0);
    }
  }
});
