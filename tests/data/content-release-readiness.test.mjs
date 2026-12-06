import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";

const source = path => readFile(new URL("../../"+path,import.meta.url),"utf8");
const load = async path => import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(await source(path))).toString("base64"));
const {getDictionary}=await load("lib/dictionaries.ts");
const {stationProjects}=await load("lib/station-projects.ts");

test("both languages describe the real enquiry journey without stale contact placeholders",()=>{
  for(const locale of ["ar","en"]){
    const d=getDictionary(locale);
    assert.match(d.home.contactText,/واتساب|WhatsApp/);
    assert.doesNotMatch(d.home.contactText,/ستُضاف|will be added/);
    assert.doesNotMatch(d.home.contactCta,/قريبًا|coming soon/);
    assert.match(d.home.inquiryForm.phone,/إلزامي|required/);
    assert.ok(d.home.inquiryForm.success);
    assert.ok(d.meta.title.includes(locale==="ar"?"عوايد":"Awaed"));
  }
});
test("the stations retain distinct commercial purposes",()=>{
  assert.match(stationProjects["al-bashayer"].ar.offer,/تأجير/);
  assert.match(stationProjects["al-bashayer"].en.offer,/lease/);
  assert.match(stationProjects.dhahban.ar.offer,/بالكامل/);
  assert.match(stationProjects.dhahban.en.offer,/Entire project/);
});
test("preview deployment remains manual, restricted to unified branch and exact approved revision",async()=>{
  const workflow=await source(".github/workflows/deploy-cloudflare.yml");
  assert.match(workflow,/on:\s+workflow_dispatch:/);
  assert.doesNotMatch(workflow,/^  (push|pull_request|schedule):/m);
  assert.match(workflow,/github.ref == 'refs\/heads\/integration\/awaed-unified-preview'/);
  assert.match(workflow,/inputs.confirm_preview_deployment == true/);
  assert.match(workflow,/test "\$APPROVED_SHA" = "\$GITHUB_SHA"/);
  assert.match(workflow,/ref: \$\{\{ github.sha \}\}/);
  assert.match(workflow,/secrets.PREVIEW_RECOVERY_SIGNING_KEY/);
  assert.match(workflow,/AWAED_RECOVERY_SIGNING_KEY: process.env.AWAED_RECOVERY_SIGNING_KEY/);
  assert.doesNotMatch(workflow,/randomBytes/);
  assert.match(workflow,/wrangler deploy --config wrangler.jsonc --env preview/);
});
