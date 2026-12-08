import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const load=p=>JSON.parse(readFileSync(new URL("../../"+p,import.meta.url),"utf8"));
const data=load("data/riwa-cad-sidewalk-reference.json"),draw=load("data/riwa-cad-drawings.json"),audit=load("docs/engineering-review/riwa-road-layer-audit.json"),curve=load("docs/engineering-review/riwa-curve-audit.json");
for(const [key,count,plots] of [["riwa-1",19,278],["riwa-2",36,404]])test(key+" sidewalk reference contains only screened native entities",()=>{
 const p=data[key],a=audit[key],view=draw[key].view;
 assert.equal(p.status,"reference-only");assert.equal(p.source_sha256,a.source_sha256);
 assert.equal(p.lines.length,count);assert.equal(new Set(p.lines.map(l=>l.handle)).size,count);
 for(const l of p.lines){assert.equal(l.layer,"Sidewalk");assert.ok(a.entities.some(e=>e.handle===l.handle&&e.layer==="Sidewalk"&&e.status==="near_nonintruding"));assert.ok(l.vertices.length>=2&&l.vertices.every(v=>v.length===2&&v.every((n,i)=>Number.isFinite(n)&&n>=0&&n<=view[i])));}
 assert.equal(draw[key].regions.filter(r=>r.kind==="plot").length,plots);assert.equal(curve[key].curved_within_half,plots);
});
