import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
const src=readFileSync(new URL("../../components/WebsiteAnalytics.tsx",import.meta.url),"utf8");
const policy=src.slice(src.indexOf("const denied ="),src.indexOf("let enabledForSession"));
const c=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(policy+"\nexport {analyticsAllowed,advertisingAllowed,consentState,adsChoice};")).toString("base64"));
test("Official ads require a new explicit consent; QA retains its separate choice",()=>{
 for(const x of [null,"no","unset","snap-v1","all"])assert.equal(c.analyticsAllowed(x),false);
 assert.equal(c.analyticsAllowed("yes"),true);
 assert.equal(c.consentState("yes").ad_storage,"denied");
 assert.equal(c.consentState("snap-tiktok-v1").ad_storage,"granted");
 assert.equal(c.consentState("snap-tiktok-v1").ad_user_data,"granted");
 assert.equal(c.consentState("snap-tiktok-v1").ad_personalization,"denied");
 assert.equal(c.analyticsAllowed("all",true),true);
 assert.equal(c.analyticsAllowed("snap-tiktok-v1",true),false);
 assert.equal(c.consentState("all",true).ad_personalization,"granted");
});

test("V2 requires renewed explicit permission and keeps QA isolated",async()=>{
 const v2=policy.replaceAll("process.env.NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2",JSON.stringify("1"));
 const c2=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(v2+"\nexport {analyticsAllowed,advertisingAllowed,consentState,adsChoice};")).toString("base64"));
 assert.equal(c2.adsChoice,"snap-tiktok-v2");
 assert.equal(c2.analyticsAllowed("snap-tiktok-v1"),false);
 assert.equal(c2.advertisingAllowed("snap-tiktok-v1"),false);
 assert.equal(c2.analyticsAllowed("yes"),true);
 assert.equal(c2.consentState("yes").ad_storage,"denied");
 assert.equal(c2.advertisingAllowed("snap-tiktok-v2"),true);
 assert.equal(c2.consentState("snap-tiktok-v2").ad_personalization,"denied");
 assert.equal(c2.advertisingAllowed("snap-tiktok-v2",true),false);
 assert.equal(c2.advertisingAllowed("all",true),true);
});