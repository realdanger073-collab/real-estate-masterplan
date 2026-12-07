import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const drawings=JSON.parse(await readFile(new URL("../../data/riwa-cad-drawings.json",import.meta.url),"utf8"));
const validation=JSON.parse(await readFile(new URL("../../data/riwa-cad-validation.json",import.meta.url),"utf8"));
for(const [key,count,blocks] of [["riwa-1",278,29],["riwa-2",404,37]])test(key+" CAD integrity",()=>{
 const d=drawings[key],r=validation[key],p=d.regions.filter(x=>x.kind==="plot"),b=d.regions.filter(x=>x.kind==="block");
 assert.equal(p.length,count);assert.equal(b.length,blocks);assert.deepEqual(p.map(x=>Number(x.number)).sort((a,b)=>a-b),Array.from({length:count},(_,i)=>i+1));
 assert.equal(new Set(d.regions.map(x=>x.id)).size,d.regions.length);assert.ok(!d.geographic&&!d.roads);
 assert.ok(p.every(x=>x.areaM2>0&&x.blockNumber&&x.dimensions[1].includes("Street width:")&&x.vertices.length>=4&&JSON.stringify(x.vertices[0])===JSON.stringify(x.vertices.at(-1))));
 assert.ok(p.every(x=>[...x.vertices,x.anchor].every(v=>v.every((z,i)=>Number.isFinite(z)&&z>=0&&z<=d.view[i]))));
 assert.ok(Math.abs(p.reduce((a,x)=>a+x.areaM2,0)-r.area_m2)<1e-6);
 assert.ok(b.every(x=>!x.vertices&&Math.abs(x.areaM2-p.filter(y=>y.blockNumber===x.number).reduce((a,y)=>a+y.areaM2,0))<1e-6));
 assert.ok(p.every(x=>!Object.keys(x).some(k=>/price|valuation|availability/i.test(k))));
 if(key==="riwa-2")assert.ok(r.overlaps.some(x=>x[0]===339&&x[1]===340&&x[2]>.87));
});

const locations=JSON.parse(await readFile(new URL("../../data/riwa-cad-location-candidate.json",import.meta.url),"utf8"));
for(const key of ["riwa-1","riwa-2"])test(key+" trial geographic projection stays reference-only",()=>{const g=locations[key];assert.equal(g.status,"unconfirmed-reference");assert.equal(g.assumedEpsg,32637);assert.equal(g.corners.length,4);assert.ok(g.corners.every(([x,y])=>x>39&&x<40&&y>21&&y<22));assert.ok(g.maxInterpolationErrorM<0.01&&g.roundtripErrorM<0.00001);assert.ok(!drawings[key].geographic);});
