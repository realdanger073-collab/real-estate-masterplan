import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {stripTypeScriptTypes} from "node:module";
const source=JSON.parse(await readFile(new URL("../../data/doha-residential-plan.json",import.meta.url),"utf8"));
const reference=source.map(x=>({...x,areaHundredths:Math.round(x.area*100),priceHalalas:Math.round(x.area*100)*x.rate}));
const raw=await readFile(new URL("../../lib/doha-preview-estimates.ts",import.meta.url),"utf8");
const code=raw.replace('import "server-only";',"").replace(/import \{ createPublicClient \}[^\n]+/,"").replace(/import \{ residentialPlots, type DohaPlot \}[^\n]+/,"const residentialPlots="+JSON.stringify(reference)+";").replace(/import \{ isAwaedPublicPlanEnabled \}[^\n]+/,"");
const {estimatesFromInventory}=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(code)).toString("base64"));
const rows=source.map(x=>({plot_number:String(x.number),block_number:String(x.block),area_m2:x.area,price:Math.round(x.area*100)*x.rate/100}));
test("one complete inventory snapshot retains all 71 estimates and authoritative prices",()=>{
 const adjusted=rows.map(x=>({...x,price:Number(x.plot_number)===55?Number(x.area_m2)*4500:x.price}));
 const result=estimatesFromInventory(adjusted);
 assert.equal(result.length,71);assert.equal(result.find(x=>x.number===55).rate,4500);
 for(const x of result)assert.equal(x.priceHalalas,Math.round(adjusted.find(r=>Number(r.plot_number)===x.number).price*100));
});
test("reject incomplete, duplicated, mismatched and invalid inventory instead of publishing stale prices",()=>{
 assert.equal(estimatesFromInventory(rows.slice(1)),null);
 assert.equal(estimatesFromInventory([...rows.slice(1),rows[1]]),null);
 assert.equal(estimatesFromInventory(rows.map((x,i)=>i===0?{...x,block_number:"wrong"}:x)),null);
 assert.equal(estimatesFromInventory(rows.map((x,i)=>i===0?{...x,price:null}:x)),null);
});
test("public plan fetches published inventory only once",async()=>{
 const plan=await readFile(new URL("../../components/DohaPreviewPlan.tsx",import.meta.url),"utf8");
 assert.equal((plan.match(/getPublicPlan\(DOHA_PROJECT\)/g)||[]).length,1);
 assert.doesNotMatch(plan,/getDohaPreviewEstimates\(/);
 assert.match(plan,/unavailable \? null : estimatesFromInventory\(parcels\)/);
});