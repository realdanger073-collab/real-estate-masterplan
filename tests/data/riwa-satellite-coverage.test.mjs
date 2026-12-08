import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const load=p=>JSON.parse(readFileSync(new URL("../../"+p,import.meta.url),"utf8"));
test("Riwa satellite covers both original drawing frames",()=>{
 const locations=load("data/riwa-cad-location-candidate.json"), image=load("data/plan-satellite.json").riwa, provenance=load("docs/engineering-review/riwa-sentinel-20261126.json");
 assert.deepEqual(image.coordinates,provenance.coordinates);
 assert.equal(image.date,provenance.date);
 const [west,south,east,north]=provenance.bbox;
 for(const l of Object.values(locations))assert.ok(l.corners.every(([x,y])=>x>=west&&x<=east&&y>=south&&y<=north));
 assert.equal(provenance.valid_pixel_fraction,1);
 assert.deepEqual(provenance.source_resolution_m,[10,10]);
 assert.equal(createHash("sha256").update(readFileSync(new URL("../../public/plan-sentinel-riwa.webp",import.meta.url))).digest("hex"),provenance.sha256);
});
