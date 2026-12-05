import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";

const source=await readFile(new URL("../../lib/marketing-model.ts",import.meta.url),"utf8");
const m=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(source)).toString("base64"));
const code="Ab12Cd34Ef56Gh78";
test("opaque referral codes and fixed on-site destinations",()=>{
  assert.equal(m.campaignCodePattern.test(code),true);
  for(const target of Object.keys(m.campaignTargets))assert.equal(m.campaignDestination(target,code),target+"?ref="+code);
  for(const target of ["https://example.com","//example.com","/admin","/doha?next=evil","/ar/../admin",null])
    assert.equal(m.campaignDestination(target,code),null);
  assert.equal(m.campaignDestination("/doha","influencer-name"),null);
});
test("public campaign path allowlist excludes admin and invitation routes",()=>{
  for(const path of ["/ar","/en","/doha","/riwa1","/ar/projects/dhahban","/ar/upcoming/riwa-1","/ar/properties/00000000-0000-4000-8000-000000000001"])assert.equal(m.isCampaignPublicPath(path),true,path);
  for(const path of ["/admin","/admin/marketing","/invite","/r/"+code,"/api/marketing/event","/ar/invite","/ar/admin"])assert.equal(m.isCampaignPublicPath(path),false,path);
});
test("Saudi mobile formats map to one customer without exposing the phone to the analytics UI",()=>{
  for(const value of ["0501234567","+966501234567","00966501234567","501234567","٠٥٠١٢٣٤٥٦٧","05 0123 4567"])assert.equal(m.normalizedCampaignPhone(value),"966501234567",value);
  assert.equal(m.normalizedCampaignPhone("123"),null);
  assert.equal(m.normalizedCampaignPhone("+1234567890123456"),null);
});
test("Riyadh report dates are validated and timezone-correct",()=>{
  assert.equal(m.campaignDate("2026-12-05")?.toISOString(),"2026-12-04T21:00:00.000Z");
  assert.equal(m.campaignDate("2026-02-30"),null);
  assert.equal(m.campaignDate("2026-13-01"),null);
  assert.equal(m.campaignDate(["2026-12-05"]),null);
});
test("review SQL declares administrator-only access and deduplicated counts",async()=>{
  const sql=await readFile(new URL("../../docs/marketing-attribution/01-review-only.sql",import.meta.url),"utf8");
  assert.match(sql,/alter table public\.marketing_links enable row level security/);
  assert.match(sql,/alter table public\.marketing_events enable row level security/);
  assert.match(sql,/revoke all on public\.marketing_links,public\.marketing_events from public,anon,authenticated,service_role/);
  assert.match(sql,/unique\(kind, lead_id\)/);
  assert.match(sql,/count\(distinct e\.customer_digest\)/);
  assert.match(sql,/count\(distinct e\.visitor\)/);
  assert.match(sql,/security invoker/);
});
