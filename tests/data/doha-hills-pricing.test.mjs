import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("../../docs/data/doha-hills-preliminary-pricing.json", import.meta.url), "utf8"));

test("all 71 plot numbers are unique and complete", () => {
  assert.deepEqual(data.plots.map(p => Number(p.plot_number)).sort((a,b)=>a-b), Array.from({length:71},(_,i)=>i+1));
});
test("pricing tiers retain approved preliminary rates and counts", () => {
  for (const [tier,count,rate] of [[1,11,2800],[2,8,3000],[3,9,3200],[4,43,3500]]) {
    const rows = data.plots.filter(p=>p.pricing_tier===tier);
    assert.equal(rows.length,count);
    assert.ok(rows.every(p=>p.price_per_m2_sar===rate));
  }
});
test("missing values remain unknown and all records remain unpublished", () => {
  assert.equal(data.plots.filter(p=>p.area_m2===null).length,43);
  for (const p of data.plots) {
    assert.equal(p.is_published,false);
    assert.equal(p.sale_status,null);
    assert.equal(p.estimated_price_sar,p.area_m2===null?null:Math.round(p.area_m2*p.price_per_m2_sar*100)/100);
  }
  assert.equal(data.project.construction_status,"under_construction");
  assert.equal(data.reported_summary.estimated_total_sar,179027430);
});
