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
 const parsed=JSON.parse(config);
 assert.equal(parsed.name,"awaed-real-estate");
 assert.equal(parsed.main,"production-worker.mjs");
 assert.deepEqual(parsed.durable_objects.bindings,[{name:"RATE_LIMITER",class_name:"AwaedRateLimiter"}]);
 assert.equal(parsed.env.preview.main,"preview-worker.mjs");
 assert.doesNotMatch(JSON.stringify(parsed.durable_objects),/PREVIEW_/);
});
test("official wrapper delegates unchanged request handling and exports only the production limiter",async()=>{
 const source=await readFile(new URL("../../production-worker.mjs",import.meta.url),"utf8");
 assert.match(source,/export \{ default \} from "\.\/\.open-next\/worker\.js";/);
 assert.match(source,/export \{ PreviewRateLimiter as AwaedRateLimiter \} from "\.\/workers\/preview-rate-limiter\.mjs";/);
 assert.doesNotMatch(source,/preview-worker|preview-public-documents|preview-landing-metrics|PREVIEW_/);
 assert.match(workflow,/options: \[durable-object, upstash\]/);
 assert.match(workflow,/--var "AWAED_RATE_LIMIT_BACKEND:\$RATE_LIMIT_BACKEND"/);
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
 const expression=workflow.match(/const n=Number\(r\.plot_number\),rate=([^;]+);/);
 assert.ok(expression,"Production inventory gate must have an explicit rate rule");
 const rate=Function("n","return ("+expression[1]+")");
 const groups=[
  [4500,[1,2,26,27,28,29,34,35,36,37,55,56]],
  [4000,[30,31,32,33]],
  [3100,[3,4,5,6,7,8,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,57,58,59,60,61,62,63,64,65]],
  [2900,[10,11,12,13,14,15,16,17]],
  [2800,[18,19,20,21,22,23,24,70,71]],
  [2500,[9,25,66,67,68,69]]
 ];
 const checked=new Set();
 for(const [expected,plots] of groups) for(const n of plots){
  assert.ok(!checked.has(n),"Duplicate expected plot "+n);checked.add(n);
  assert.equal(rate(n),expected,"Plot "+n);
 }
 assert.equal(checked.size,71);
 assert.match(workflow,/NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2: '1'/);
 assert.match(workflow,/--var NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2:1/);
});