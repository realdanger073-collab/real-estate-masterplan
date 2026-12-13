import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";

const src=readFileSync(new URL("../../components/WebsiteAnalytics.tsx",import.meta.url),"utf8");
const policy=src.slice(src.indexOf("const denied ="),src.indexOf("let enabledForSession"));
const code=stripTypeScriptTypes(policy+"\nexport {analyticsAllowed,adsChoice,withAds,granted};");
const consent=await import("data:text/javascript;base64,"+Buffer.from(code).toString("base64"));
test("No implicit enrollment in combined Snap and TikTok measurement",()=>{
  for(const choice of [null,"no","unset","snap-v1","all"])
    assert.equal(consent.analyticsAllowed(choice),false);
  assert.equal(consent.analyticsAllowed("yes"),true);
  assert.equal(consent.granted.ad_storage,"denied");
  assert.equal(consent.granted.ad_user_data,"denied");
  assert.equal(consent.adsChoice,"snap-tiktok-v1");
  assert.equal(consent.analyticsAllowed(consent.adsChoice),true);
  assert.equal(consent.withAds.ad_storage,"granted");
  assert.equal(consent.withAds.ad_user_data,"granted");
  assert.equal(consent.withAds.ad_personalization,"denied");
});
