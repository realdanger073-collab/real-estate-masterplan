import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {stripTypeScriptTypes} from "node:module";

const source=await readFile(new URL("../../lib/website-analytics.ts",import.meta.url),"utf8");
const url="data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(source)).toString("base64");
const policy=await import(url);
const clientSource=(await readFile(new URL("../../lib/lead-attribution-client.ts",import.meta.url),"utf8")).replace('"@/lib/website-analytics"',JSON.stringify(url));
const client=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(clientSource)).toString("base64"));
const landing="https://awaedreal.sa/doha?utm_source=tiktok&utm_medium=paid_social&utm_campaign=doha_launch_dec26&utm_content=land&utm_id=__CAMPAIGN_ID__";
const expected={utm_source:"tiktok",utm_medium:"paid_social",utm_campaign:"doha_launch_dec26",utm_content:"land"};
const parse=raw=>policy.approvedLeadAttribution(key=>new URL(raw).searchParams.getAll(key));
function mockStorage(){
 const map=new Map();
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),clear:()=>map.clear()};
}
function setup(consent="snap-tiktok-v1",href=landing){
 globalThis.localStorage=mockStorage();
 globalThis.sessionStorage=mockStorage();
 globalThis.window={location:{href}};
 localStorage.setItem("awaed-analytics-consent",consent);
}
test("all five actual TikTok creative labels survive without raw tracking identifiers",()=>{
 for(const creative of ["developer","opening","time","next","land"]){
   const raw=landing.replace("utm_content=land","utm_content="+creative)+"&ttclid=private&email=a%40b.com";
   assert.deepEqual(parse(raw),{...expected,utm_content:creative});
   assert.equal(policy.safeAnalyticsLocation(raw),"https://awaedreal.sa/doha?utm_source=tiktok&utm_medium=paid_social&utm_campaign=doha_launch_dec26&utm_content="+creative);
 }
});
test("Snapchat and Google campaign labels can be stored; unknown creative is omitted",()=>{
 assert.deepEqual(parse("https://awaedreal.sa/doha?utm_source=snapchat&utm_medium=paid_social&utm_campaign=doha_opening_202612&utm_content=time_machine"),{utm_source:"snapchat",utm_medium:"paid_social",utm_campaign:"doha_opening_202612",utm_content:"time_machine"});
 assert.deepEqual(parse("https://awaedreal.sa/doha?utm_source=google&utm_medium=cpc&utm_campaign=doha_opening_202612&utm_content=someone%40example.com"),{utm_source:"google",utm_medium:"cpc",utm_campaign:"doha_opening_202612",utm_content:null});
});
test("server rejects missing consent, duplicates, arbitrary personal values and incomplete campaign",()=>{
 const f=new FormData();
 for(const [key,value] of Object.entries(expected))f.set(key,value);
 assert.equal(policy.leadAttributionFromForm(f),null);
 f.set("marketing_attribution_consent","yes");
 assert.equal(policy.leadAttributionFromForm(f),null);
 f.set("marketing_attribution_consent","snap-tiktok-v1");
 f.set("ttclid","secret");
 assert.deepEqual(policy.leadAttributionFromForm(f),expected);
 f.append("utm_source","snapchat");
 assert.equal(policy.leadAttributionFromForm(f),null);
 f.set("utm_source","tiktok");
 f.set("utm_campaign","name@example.com");
 assert.equal(policy.leadAttributionFromForm(f),null);
 f.set("utm_campaign","doha_launch_dec26");
 f.delete("utm_medium");
 assert.equal(policy.leadAttributionFromForm(f),null);
});
test("capture and internal navigation retain valid consented attribution; expiry and withdrawal clear it",()=>{
 setup();
 assert.deepEqual(client.captureLeadAttribution(landing,1000000),expected);
 assert.deepEqual(client.captureLeadAttribution("https://awaedreal.sa/riwa1",1001000),expected);
 assert.equal(client.captureLeadAttribution("https://awaedreal.sa/riwa1",2800000),null);
 client.captureLeadAttribution(landing);
 localStorage.setItem("awaed-analytics-consent","no");
 const f=new FormData();
 f.set("utm_source","tiktok");
 client.attachLeadAttribution(f);
 assert.equal(f.has("utm_source"),false);
 assert.equal(policy.leadAttributionFromForm(f),null);
});
test("capture never stores preconsent data, an admin path, invalid new source, or foreign host",()=>{
 setup("yes");
 assert.equal(client.captureLeadAttribution(landing),null);
 localStorage.setItem("awaed-analytics-consent","snap-tiktok-v1");
 assert.equal(client.captureLeadAttribution("https://example.com/doha?utm_source=tiktok&utm_medium=paid_social&utm_campaign=doha_launch_dec26"),null);
 assert.equal(client.captureLeadAttribution(landing.replace("/doha","/admin")),null);
 assert.deepEqual(client.captureLeadAttribution(landing),expected);
 assert.equal(client.captureLeadAttribution(landing.replace("doha_launch_dec26","private")),null);
 assert.equal(client.captureLeadAttribution("https://awaedreal.sa/riwa1"),null);
});
test("submission captures and sanitizes source fields without modifying customer contact fields",()=>{
 setup();
 const f=new FormData();
 f.set("name","Fixture");
 f.set("utm_source","unknown");
 client.attachLeadAttribution(f);
 assert.deepEqual(policy.leadAttributionFromForm(f),expected);
 assert.equal(f.get("name"),"Fixture");
 assert.equal(f.has("utm_id"),false);
 assert.equal(policy.leadAttributionLabel(expected),"TikTok / paid_social / doha_launch_dec26 / land");
 assert.equal(policy.leadAttributionLabel({utm_source:null}),null);
});
