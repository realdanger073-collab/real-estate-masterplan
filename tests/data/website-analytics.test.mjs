import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {stripTypeScriptTypes} from "node:module";
const source=await readFile(new URL("../../lib/website-analytics.ts",import.meta.url),"utf8");
const m=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(source)).toString("base64"));
test("all five project families and public pages can be measured",()=>{
  for(const p of ["/ar","/en","/doha","/ar/projects/doha-hills","/en/projects/doha-hills","/riwa1","/en/riwa2","/ar/upcoming/riwa-1","/ar/stations/al-bashayer","/en/stations/dhahban","/ar/projects/al-bashayer","/en/projects/dhahban","/ar/services","/en/offers","/ar/gallery","/ar/masterplan","/en/properties/00000000-0000-4000-8000-000000000001"])assert.ok(m.isWebsiteAnalyticsPath(p),p);
  for(const p of ["/admin","/ar/admin","/api/health","/invite","/r/Ab12Cd34Ef56Gh78","/en/projects/private","/doha/opening"])assert.equal(m.isWebsiteAnalyticsPath(p),false,p);
});
test("approved campaign parameters survive but personal and private parameters do not",()=>{
  const location="https://awaedreal.sa/doha?utm_source=snapchat&utm_medium=influencer&utm_campaign=doha_marketing&utm_content=private-label&ref=Ab12Cd34Ef56Gh78&phone=0500000000&email=example%40example.com#contact";
  assert.equal(m.safeAnalyticsLocation(location),"https://awaedreal.sa/doha?utm_source=snapchat&utm_medium=influencer&utm_campaign=doha_marketing");
  assert.equal(m.safeAnalyticsLocation("https://awaedreal.sa/doha?utm_source=someone@example.com&utm_source=tiktok&utm_medium=private&plot=12#contact"),"https://awaedreal.sa/doha");
  assert.equal(m.safeAnalyticsLocation("https://awaedreal.sa/ar?ref=Ab12Cd34Ef56Gh78"),m.safeAnalyticsLocation("https://awaedreal.sa/ar"));
  assert.equal(m.safeAnalyticsLocation("https://awaedreal.sa/doha_pdf?utm_source=snapchat&phone=0500000000"),"https://awaedreal.sa/doha_pdf?utm_source=snapchat");
});
test("exclude preview, nonofficial, admin, and insecure origins",()=>{
  for(const u of ["https://awaed-real-estate-preview.realdanger073.workers.dev/ar","https://awaedreal.com/ar","https://awaedreal.sa.evil.example/ar","http://awaedreal.sa/ar","https://awaedreal.sa/admin","https://awaedreal.sa:444/ar"])assert.equal(m.safeAnalyticsLocation(u),null,u);
});
test("referrer sends no arbitrary path or user-supplied text",()=>{
  assert.equal(m.safeAnalyticsReferrer("https://www.google.com/search?q=private"),"https://www.google.com");
  assert.equal(m.safeAnalyticsReferrer("https://awaedreal.sa/ar?email=private#contact"),"https://awaedreal.sa/ar");
  assert.equal(m.safeAnalyticsReferrer("https://awaedreal.sa/admin/login?code=private"),"");
  assert.equal(m.safeAnalyticsReferrer("https://private.example.com/?name=private"),"");
});
test("indexing requires explicit approval and exact official canonical origin",()=>{
  assert.equal(m.isIndexingEnabled("https://awaedreal.sa","1"),true);
  for(const [url,flag] of [["https://awaedreal.sa",undefined],["https://awaedreal.sa","0"],["https://www.awaedreal.sa","1"],["https://awaed-real-estate-preview.realdanger073.workers.dev","1"],["https://example.com","1"],[undefined,"1"]])assert.equal(m.isIndexingEnabled(url,flag),false);
});
