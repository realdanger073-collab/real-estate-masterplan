import assert from "node:assert/strict";
import test,{after} from "node:test";
import {readFile} from "node:fs/promises";
import {Miniflare,convertV4MiniflareOptions} from "miniflare";
import {landingGroup,recordLanding} from "../../workers/preview-landing-metrics.mjs";
const base="https://awaed-real-estate-preview.realdanger073.workers.dev";
function req(path,headers={},method="GET"){return new Request(base+path,{method,headers:{accept:"text/html",...headers}});}
test("landing count only keeps fixed route categories, ignores raw query and non-document requests",()=>{
 assert.equal(landingGroup(req("/doha?ttclid=private&id=private")),"doha");
 assert.equal(landingGroup(req("/en/projects/doha-hills")),"doha");
 for(const x of [req("/admin"),req("/api/health"),req("/doha",{rsc:"1"}),req("/doha",{"sec-purpose":"prefetch"}),req("/doha",{"sec-fetch-dest":"image"}),req("/doha",{},"POST"),new Request("https://awaedreal.sa/doha",{headers:{accept:"text/html"}})])assert.equal(landingGroup(x),null);
});
test("recording is nonblocking and sends only group and outcome",async()=>{
 const calls=[],pending=[];
 recordLanding(req("/doha?ttclid=private"),new Response("x"),{PREVIEW_LANDING_METRICS:{getByName:()=>({record:async(...v)=>{calls.push(v)}})}},{waitUntil:x=>pending.push(x)});
 await Promise.all(pending);assert.deepEqual(calls,[["doha","ok"]]);
 recordLanding(req("/doha"),new Response("x"),{},{}); // unavailable binding must not break page
});
const source=await readFile(new URL("../../workers/preview-landing-counter.mjs",import.meta.url),"utf8");
const metric=await readFile(new URL("../../workers/preview-landing-metrics.mjs",import.meta.url),"utf8");
const mf=new Miniflare(convertV4MiniflareOptions({compatibilityDate:"2026-11-28",modules:[
 {type:"ESModule",path:"test.mjs",contents:`export { PreviewLandingCounter } from "./counter.mjs"; export default {async fetch(r,e){const s=e.COUNTER.getByName("qa");if(r.method==="GET")return Response.json(await s.summary(7));const x=await r.json();try{await s.record(x.route,x.outcome);return new Response(null,{status:204})}catch{return new Response(null,{status:400})}}};`},
 {type:"ESModule",path:"counter.mjs",contents:source},
 {type:"ESModule",path:"preview-landing-metrics.mjs",contents:metric}],durableObjects:{COUNTER:{className:"PreviewLandingCounter",useSQLite:true}}}));
after(()=>mf.dispose());
test("SQLite aggregate counts concurrent requests and rejects arbitrary identifiers",async()=>{
 const send=(route,outcome)=>mf.dispatchFetch("http://localhost",{method:"POST",body:JSON.stringify({route,outcome})});
 const responses=await Promise.all([send("doha","ok"),send("doha","ok"),send("doha","error"),send("private","ok")]);
 assert.deepEqual(responses.map(x=>x.status),[204,204,204,400]);
 const rows=await (await mf.dispatchFetch("http://localhost")).json();
 assert.equal(rows.length,2);assert.equal(rows.find(x=>x.outcome==="ok").hits,2);assert.equal(rows.find(x=>x.outcome==="error").hits,1);
});