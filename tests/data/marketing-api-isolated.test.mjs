import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { NextRequest } from "next/server.js";

// Import the actual policy, signing code and route handler with a deliberately
// small in-memory sales adapter. No Supabase, Redis, credentials or HTTP server.
// This verifies application behavior, not PostgREST, database constraints or RLS.
const uri=source=>"data:text/javascript;base64,"+Buffer.from(source).toString("base64");
async function source(path){return readFile(new URL("../../"+path,import.meta.url),"utf8");}
const model=uri(stripTypeScriptTypes(await source("lib/marketing-model.ts")));
const memory=uri(`
export const links=new Map(),events=new Map();
export let consent="yes",cookie="";
export function setConsent(value,raw){consent=value;cookie=raw;}
export function cookies(){return {get:name=>({value:name==="awaed_campaign_consent"?consent:cookie})};}
export let rateAllowed=true;
export function setRate(value){rateAllowed=value;}
export async function checkMarketingRateLimit(){return {allowed:rateAllowed};}
export function salesService(){return {from(table){
  if(table==="marketing_links"){
    const query={};return {select(){return this},eq(k,v){query[k]=v;return this},async maybeSingle(){const link=links.get(query.code);return {data:link&&link.active===query.active?{code:link.code,target:link.target}:null,error:null}}};
  }
  if(table==="marketing_events")return {async upsert(event,options){if(options.onConflict!=="id"||!options.ignoreDuplicates)throw Error("Unexpected event write");if(!events.has(event.id))events.set(event.id,event);return {error:null}}};
  throw Error("Unexpected table "+table);
}}}
`);
const serverSource=(await source("lib/marketing-server.ts")).replace('import "server-only";','').replace('"next/headers"',JSON.stringify(memory)).replace('"@/lib/supabase/sales-service"',JSON.stringify(memory)).replace('"@/lib/marketing-model"',JSON.stringify(model));
const serverURI=uri(stripTypeScriptTypes(serverSource));
const routeSource=(await source("app/api/marketing/event/route.ts")).replace('"next/server"',JSON.stringify(import.meta.resolve("next/server.js"))).replace('"@/lib/marketing-model"',JSON.stringify(model)).replace('"@/lib/marketing-server"',JSON.stringify(serverURI)).replace('"@/lib/rate-limit"',JSON.stringify(memory));
const api=await import(uri(stripTypeScriptTypes(routeSource)));
const server=await import(serverURI),db=await import(memory);
const origin="https://campaign.example.test",code="Ab12Cd34Ef56Gh78",second="Zz98Yy76Xx54Ww32",inactive="Aa00Bb11Cc22Dd33";
const id=n=>"00000000-0000-4000-8000-"+String(n).padStart(12,"0");
const signingKey="synthetic-local-test-only-signing-key-012345";
function reset(){process.env.AWAED_MARKETING_ENABLED="1";process.env.AWAED_MARKETING_SIGNING_KEY=signingKey;db.links.clear();db.events.clear();db.setRate(true);db.setConsent("yes","");for(const [k,target,active] of [[code,"/doha",true],[second,"/riwa1",true],[inactive,"/ar",false]])db.links.set(k,{code:k,target,active});}
async function post(body,{consent="yes",cookie="",from=origin,raw=false}={}){
  const request=new NextRequest(origin+"/api/marketing/event",{method:"POST",headers:{origin:from,"content-type":"application/json",cookie:"awaed_campaign_consent="+consent+(cookie?"; awaed_campaign="+cookie:"")},body:raw?body:JSON.stringify(body)});
  return api.POST(request);
}
function signed(response){const value=response.cookies.get("awaed_campaign")?.value;assert.ok(value);return value;}
test("opaque random links, active-only lookup and signed attribution integrity",async()=>{
  reset();
  const codes=new Set(Array.from({length:128},()=>server.newCampaignCode()));
  assert.equal(codes.size,128);for(const k of codes)assert.match(k,/^[A-Za-z0-9_-]{16}$/);
  assert.deepEqual(await server.lookupCampaign(code),{code,target:"/doha"});
  assert.equal(await server.lookupCampaign(inactive),null);
  assert.equal(await server.lookupCampaign("https://evil.test"),null);
  db.links.set(code,{code,target:"https://evil.test",active:true});
  assert.equal(await server.lookupCampaign(code),null);
  const value=server.freshAttribution(code,null,id(1));
  const cookie=server.signAttribution(value);assert.deepEqual(server.readAttribution(cookie),value);
  const tampered=cookie.slice(0,-1)+(cookie.endsWith("a")?"b":"a");assert.equal(server.readAttribution(tampered),null);
  assert.equal(server.readAttribution(server.signAttribution({...value,expires:1})),null);
  process.env.AWAED_MARKETING_ENABLED="0";assert.equal(server.readAttribution(cookie),null);
});
test("event API fails closed for disabled, cross-origin, missing consent and invalid inputs",async()=>{
  reset();
  process.env.AWAED_MARKETING_ENABLED="0";
  assert.equal((await post({kind:"visit",id:id(1),code})).status,404);
  process.env.AWAED_MARKETING_ENABLED="1";
  assert.equal((await post({kind:"visit",id:id(1),code},{from:"https://elsewhere.test"})).status,403);
  assert.equal((await post({kind:"visit",id:id(1),code},{consent:"no"})).status,403);
  assert.equal((await post("{bad",{raw:true})).status,400);
  assert.equal((await post({kind:"visit",id:"bad",code})).status,400);
  assert.equal((await post({kind:"visit",id:id(1),code:"bad"})).status,400);
  assert.equal((await post({kind:"visit",id:id(1),code:inactive})).status,404);
  assert.equal((await post({kind:"inquiry",id:id(1),code})).status,400);
  assert.equal((await post({kind:"call",id:id(1),code})).status,404);
  db.setRate(false);assert.equal((await post({kind:"visit",id:id(1),code})).status,429);
  assert.equal(db.events.size,0);
});
test("visits, repeat visits, reattribution, contact events and revocation",async()=>{
  reset();
  const first=await post({kind:"visit",id:id(1),code});assert.equal(first.status,200);
  assert.equal(first.cookies.get("awaed_campaign").httpOnly,true);
  assert.equal(first.cookies.get("awaed_campaign").sameSite,"lax");
  const cookie=signed(first);assert.equal(server.readAttribution(cookie).visitor,id(1));
  assert.equal((await post({kind:"visit",id:id(1),code},{cookie})).status,200);
  assert.equal(db.events.size,1);
  const repeat=await post({kind:"visit",id:id(2),code},{cookie});assert.equal(repeat.status,200);
  assert.equal(server.readAttribution(signed(repeat)).visitor,id(1));
  const changed=await post({kind:"visit",id:id(3),code:second},{cookie});assert.equal(changed.status,200);
  const current=signed(changed);assert.equal(server.readAttribution(current).visitor,id(1));
  assert.equal(server.readAttribution(current).code,second);
  for(const [kind,n] of [["whatsapp",4],["call",5]])assert.equal((await post({kind,id:id(n)},{cookie:current})).status,200);
  assert.equal(db.events.size,5);assert.equal(db.events.get(id(4)).code,second);
  const revoked=await post({kind:"revoke"},{consent:"no",cookie:current});
  assert.equal(revoked.status,200);assert.equal(revoked.cookies.get("awaed_campaign").maxAge,0);
  assert.equal((await post({kind:"call",id:id(6)},{consent:"no",cookie:current})).status,403);
  db.links.get(second).active=false;
  assert.equal((await post({kind:"call",id:id(6)},{cookie:current})).status,503);
  assert.equal(db.events.size,5);
});
test("saved leads require consent and share a normalized digest without raw phone",async()=>{
  reset();
  const cookie=server.signAttribution(server.freshAttribution(code,null,id(1)));
  db.setConsent("no",cookie);
  await server.attributeSavedLead("inquiry",id(10),"0501234567");
  assert.equal(db.events.size,0);
  db.setConsent("yes",cookie);
  await server.attributeSavedLead("inquiry",id(10),"0501234567");
  await server.attributeSavedLead("inquiry",id(10),"0501234567");
  await server.attributeSavedLead("interest",id(11),"+966501234567","doha-hills");
  await server.attributeSavedLead("interest",id(12),"bad","doha-hills");
  assert.equal(db.events.size,2);
  assert.match(db.events.get(id(10)).customer_digest,/^[a-f0-9]{64}$/);
  assert.equal(db.events.get(id(10)).customer_digest,db.events.get(id(11)).customer_digest);
  assert.equal(db.events.get(id(11)).project,"doha-hills");
  assert.doesNotMatch(JSON.stringify([...db.events.values()]),/0501234567|966501234567/);
});
