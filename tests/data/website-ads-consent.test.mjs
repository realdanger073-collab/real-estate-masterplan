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
