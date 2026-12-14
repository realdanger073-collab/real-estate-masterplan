import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";
const read = (p) => readFileSync(new URL("../../"+p, import.meta.url), "utf8");
const json = (p) => JSON.parse(read(p));
const evidence = json("data/doha-engineer-grid-preview.json");
const imagery = json("data/doha-map-imagery.json");
const gis = json("data/doha-gis-722.json");
const inventory = json("data/doha-residential-plan.json");
const preview = "https://awaed-real-estate-preview.realdanger073.workers.dev";
function load(path, imports, site) {
  const code = ts.transpileModule(read(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
  const exports = {};
  new Function("require", "exports", "process", code)(key => {
    assert.ok(key in imports, key);
    return imports[key];
  }, exports, { env: { NEXT_PUBLIC_SITE_URL: site } });
  return exports;
}
function modules(site) {
  const grid = load("lib/doha-grid-preview.ts", {
    "@/data/doha-engineer-grid-preview.json": evidence,
    "@/data/doha-map-imagery.json": imagery
  }, site);
  const runtime = load("lib/doha-gis.ts", {
    "@/data/doha-gis-722.json": gis,
    "@/lib/doha-grid-preview": grid
  }, site);
  return { grid, runtime };
}
test("all 71 engineer areas match existing recorded areas; no pricing changes", () => {
  assert.equal(evidence.recordedResidentialAreasM2.length, 71);
  assert.deepEqual(evidence.recordedResidentialAreasM2, inventory.map(p => p.area));
  assert.equal(inventory.reduce((a,p) => a+Math.round(p.area*100),0), Math.round(evidence.recordedResidentialTotalM2*100));
  assert.equal(evidence.surveyApproved,false);
  assert.equal(evidence.crsExplicitlyCertified,false);
});
test("official and hosted preview translate every plot and facility and road frame together", () => {
  const { grid, runtime } = modules(preview);
  const official = modules("https://awaedreal.sa");
  const local = modules("http://127.0.0.1:13100");
  assert.equal(grid.engineerGridPreviewEnabled,true);
  assert.equal(official.grid.engineerGridPreviewEnabled,true);
  assert.equal(local.grid.engineerGridPreviewEnabled,false);
  assert.deepEqual(grid.dohaMapImagery.satellite, imagery.satellite);
  assert.deepEqual(official.grid.dohaMapImagery, grid.dohaMapImagery);
  assert.deepEqual(local.grid.dohaMapImagery, imagery);
  const eps=1e-10;
  const compare=(a,b)=>{
    assert.ok(Math.abs(b[0]-a[0]-evidence.deltaLongitude)<eps);
    assert.ok(Math.abs(b[1]-a[1]-evidence.deltaLatitude)<eps);
  };
  imagery.plan.coordinates.forEach((p,i)=>compare(p,grid.dohaMapImagery.plan.coordinates[i]));
  for(const f of gis.features) {
    const n=f.properties.plot_number;
    const shifted=n ? runtime.gisPlots.get(n) : runtime.gisFacilities.find(p=>p.id===f.id);
    const unchanged=n ? local.runtime.gisPlots.get(n) : local.runtime.gisFacilities.find(p=>p.id===f.id);
    const officialFeature=n ? official.runtime.gisPlots.get(n) : official.runtime.gisFacilities.find(p=>p.id===f.id);
    assert.deepEqual(officialFeature,shifted);
    assert.deepEqual(unchanged,f);
    compare(f.properties.label,shifted.properties.label);
    assert.equal(shifted.geometry.coordinates.length,f.geometry.coordinates.length);
    f.geometry.coordinates.forEach((ring,i)=>{
      assert.equal(ring.length,shifted.geometry.coordinates[i].length);
      ring.forEach((p,j)=>compare(p,shifted.geometry.coordinates[i][j]));
      assert.deepEqual(shifted.geometry.coordinates[i][0],shifted.geometry.coordinates[i].at(-1));
    });
    const before=local.runtime.toPlanPixel(f.properties.label),after=runtime.toPlanPixel(shifted.properties.label);
    assert.ok(Math.hypot(before[0]-after[0],before[1]-after[1])<1e-6);
    assert.equal(shifted.properties.source_area_m2,f.properties.source_area_m2);
    if(n){assert.equal(grid.engineerRecordedArea(n),inventory[n-1].area);assert.equal(official.grid.engineerRecordedArea(n),inventory[n-1].area);assert.equal(local.grid.engineerRecordedArea(n),undefined);}
  }
});
