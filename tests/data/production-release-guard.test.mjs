import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
const workflow=await readFile(new URL("../../.github/workflows/deploy-production.yml",import.meta.url),"utf8");
const config=await readFile(new URL("../../wrangler.jsonc",import.meta.url),"utf8");
test("production workflow has explicit manual branch and SHA gates",()=>{
 assert.match(workflow,/workflow_dispatch:/);
 assert.match(workflow,/confirm_production_deployment:[\s\S]*?default: false/);
 assert.match(workflow,/github\.ref == 'refs\/heads\/release\/awaed-sa-preflight' && github\.event_name == 'workflow_dispatch' && inputs\.confirm_production_deployment == true/);
 assert.match(workflow,/test "\$APPROVED_SHA" = "\$GITHUB_SHA"/);
 assert.doesNotMatch(workflow,/\b(?:push|pull_request|schedule):/);
});
test("official build does not select Preview environment or QA tags",()=>{
 assert.match(workflow,/npx --no-install opennextjs-cloudflare build/);
 assert.doesNotMatch(workflow,/--env preview|npm run build:cloudflare|PREVIEW_SUPABASE_ANON_KEY/);
 for(const flag of ["AWAED_PREVIEW_GTM_QA","AWAED_PREVIEW_PIXEL_CSP","AWAED_PREVIEW_QA_HARNESS"]){
 assert.ok(workflow.includes(flag+": '0'"));assert.ok(workflow.includes("--var "+flag+":0"));
 }
 assert.match(workflow,/NEXT_PUBLIC_SITE_URL: https:\/\/awaedreal\.sa/);
 assert.match(workflow,/NEXT_PUBLIC_SUPABASE_URL: https:\/\/vactyvjgpemngcjnzadr\.supabase\.co/);
 assert.match(config,/"main": "\.open-next\/worker\.js"/);
});
test("deployment still verifies inventory and refuses unreviewed code",()=>{
 assert.match(workflow,/rows\.length!==71/);
 assert.match(workflow,/Inventory mismatch/);
 assert.match(workflow,/SMOKE_EXPECT_NOINDEX: '0'/);
 assert.match(workflow,/AWAED_REQUIRE_ADMIN_MFA: '1'/);
});

test("production release requires database preflight, approved rates and matching build/runtime consent flag",()=>{
 assert.match(workflow,/confirm_database_preflight:[\s\S]*?default: false/);
 assert.match(workflow,/inputs\.confirm_database_preflight == true/);
 assert.match(workflow,/n>=26&&n<=37\?4000:n===55\|\|n===56\?4500/);
 assert.match(workflow,/NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2: '1'/);
 assert.match(workflow,/--var NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2:1/);
});