import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {stripTypeScriptTypes} from "node:module";
async function load(path,replacements={}){
 let s=await readFile(new URL(path,import.meta.url),"utf8");
 for(const [a,b] of Object.entries(replacements))s=s.replace(a,JSON.stringify(b));
 return "data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(s)).toString("base64");
}
const policyUrl=await load("../../lib/website-analytics.ts");
const url=await load("../../lib/lead-touch.ts",{'"@/lib/website-analytics"':policyUrl});
const {observedTouch,checkedState,advanceTouch,safeTouchRow,touchLifetime}=await import(url);
const redirect=await import(await load("../../lib/public-query.ts"));
const t=1700000000000, base="https://awaedreal.sa/doha", local="http://127.0.0.1:13100/doha";
test("UTM beats conflicting click ID and referrer; no raw query saved",()=>{
 const x=observedTouch(base+"?utm_source=tiktok&utm_medium=paid_social&utm_campaign=doha_launch_dec26&sccid=SnapFake_123&email=secret%40example.com","Snapchat","https://www.snapchat.com/path?email=secret",t);
 assert.equal(x.source,"tiktok");assert.equal(x.source_confidence,"high");assert.equal(x.click_id,null);assert.equal(x.landing_url,base);assert.equal(x.referrer,"https://www.snapchat.com");
});
test("click ID, UA and referrer fallback; direct is low confidence",()=>{
 for(const [query,ua,ref,source,confidence] of [
 ["?ttclid=abc","","","tiktok","high"],["?ScCid=abc","","","snapchat","high"],["?sccid=abc","","","snapchat","high"],["?gclid=abc","","","google","high"],
 ["","musical_ly","","tiktok","medium"],["","BytedanceWebview","","tiktok","medium"],["","Snapchat","","snapchat","medium"],["","","https://www.tiktok.com/foo?q=a","tiktok","medium"],["","","","direct","low"]]){
 const x=observedTouch(local+query,ua,ref,t,true);assert.equal(x.source,source);assert.equal(x.source_confidence,confidence);}
});
test("sample test labels only in fixture; invalid identifiers and raw paths excluded",()=>{
 const x=observedTouch(local+"?utm_source=tiktok&utm_campaign=test&ttclid=abc","","",t,true);
 assert.equal(x.campaign,"test");assert.equal(x.click_id,"abc");assert.equal(x.medium,"paid_social");
 const real=observedTouch(base+"?utm_source=tiktok&utm_campaign=test&ttclid=abc","","",t);
 assert.equal(real.campaign,null);assert.equal(real.click_id,null);
 assert.equal(observedTouch(base+"?ttclid=0500000000","","",t).click_id,null);
 assert.equal(observedTouch("https://awaedreal.sa/admin?ttclid=abc","","",t,true),null);
 assert.equal(observedTouch("https://example.com/doha","","",t),null);
});
test("first touch immutable; last touch updates only for new paid signals; 90-day expiry",()=>{
 const a=observedTouch(local+"?utm_source=tiktok&utm_campaign=test&ttclid=abc","","",t,true);
 const b=observedTouch(local+"?sccid=def","","",t+1,true),direct=observedTouch(local,"","",t+2,true);
 const first=advanceTouch(null,a,t),next=advanceTouch(first,b,t+1),third=advanceTouch(next,direct,t+2);
 assert.equal(first.expires,t+touchLifetime);assert.equal(next.first_touch.source,"tiktok");assert.equal(third.last_touch.source,"snapchat");
 assert.deepEqual(third,next);assert.equal(checkedState(third,t+touchLifetime,true),null);
 const validated=checkedState(third,t+3,true);assert.ok(validated);
 const row=safeTouchRow(validated);assert.equal(row.click_id,"def");assert.equal(row.first_touch.click_id,undefined);assert.equal(row.last_touch.click_id,undefined);
});
test("server reconstructs labels rather than trusting source/confidence and drops personal query values",()=>{
 const x=observedTouch(local,"","",t,true),state=advanceTouch(null,x,t);
 state.last_touch.source="tiktok";state.last_touch.source_confidence="high";state.last_touch.campaign="someone@example.com";state.last_touch.referrer="https://unknown.example/user?q=private";
 const validated=checkedState(state,t+1,true);assert.equal(validated.last_touch.source,"direct");assert.equal(validated.last_touch.source_confidence,"low");assert.equal(validated.last_touch.campaign,null);assert.equal(validated.last_touch.referrer,"");
});
test("same-origin public redirects preserve repeated parameters and encoding",()=>{
 assert.equal(redirect.appendPublicQuery("/doha",{utm_source:"tiktok",ttclid:"abc",x:["a b","c"]}),"/doha?utm_source=tiktok&ttclid=abc&x=a+b&x=c");
});
test("first-party cookie and session storage are cleared without renewed consent",async()=>{
 process.env.NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2="1";process.env.NODE_ENV="development";process.env.NEXT_PUBLIC_SITE_URL="http://127.0.0.1:13100";process.env.NEXT_PUBLIC_SUPABASE_URL="http://127.0.0.1:13912";
 const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),clear:()=>m.clear()}};
 globalThis.localStorage=storage();globalThis.sessionStorage=storage();globalThis.window={};globalThis.location={href:local+"?ttclid=abc"};
 Object.defineProperty(globalThis,"navigator",{value:{userAgent:"TikTok"},configurable:true});
 let cookie="";globalThis.document={referrer:"",get cookie(){return cookie;},set cookie(v){cookie=v.includes("Max-Age=0")?"":v.split(";")[0];}};
 const c=await import(await load("../../lib/lead-touch-client.ts",{'"@/lib/lead-touch"':url}));
 localStorage.setItem("awaed-analytics-consent","snap-tiktok-v1");assert.equal(c.captureLeadTouch(),null);assert.equal(cookie,"");
 localStorage.setItem("awaed-analytics-consent","snap-tiktok-v2");assert.equal(c.captureLeadTouch().last_touch.source,"tiktok");assert.ok(cookie.startsWith("awaed_lead_touch_v2="));
 sessionStorage.clear();location.href=local;assert.equal(c.captureLeadTouch().last_touch.source,"tiktok");
 const form=new FormData();c.attachLeadTouch(form);assert.equal(form.get("marketing_attribution_consent"),"snap-tiktok-v2");
 localStorage.setItem("awaed-analytics-consent","no");c.attachLeadTouch(form);assert.equal(form.has("lead_touch"),false);assert.equal(cookie,"");assert.equal(sessionStorage.getItem("awaed-lead-touch-v2"),null);
});
