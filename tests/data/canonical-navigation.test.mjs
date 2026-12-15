import test from "node:test";
import assert from "node:assert/strict";
import { homeRedirectPath, localeAlternates, dohaAlternates, officialOriginRedirect } from "../../lib/canonical-navigation.ts";
test("only normal homepage navigation becomes permanent; recovery and aliases remain untouched",()=>{
 for (const method of ["GET","HEAD"]) assert.equal(homeRedirectPath("/",false,method),"/ar");
 for (const path of ["/ar","/en","/doha","/riwa1","/r/abc","/ab1","/admin/login","/sitemap.xml"]) assert.equal(homeRedirectPath(path,false,"GET"),null);
 assert.equal(homeRedirectPath("/",true,"GET"),null);
 assert.equal(homeRedirectPath("/",false,"POST"),null);
});
test("official origin reference model preserves encoded query, click IDs, path and no redirect loop",()=>{
 for(const origin of ["http://awaedreal.sa","http://www.awaedreal.sa","https://www.awaedreal.sa"]){
   const input=origin+"/doha?utm_source=tiktok&utm_campaign=doha_opening_202612&ttclid=fixture%2B1&plot=57&x=1&x=2";
   const output=officialOriginRedirect(input);
   assert.equal(output,"https://awaedreal.sa"+new URL(input).pathname+new URL(input).search);
   assert.equal(officialOriginRedirect(output),null);
 }
 assert.equal(officialOriginRedirect("https://awaed-real-estate-preview.realdanger073.workers.dev/doha"),null);
 assert.equal(officialOriginRedirect("https://awaedreal.sa.evil.example/doha"),null);
});
test("language alternates use distinct self-canonicals and reciprocal Doha routes",()=>{
 assert.equal(localeAlternates("ar","/projects").canonical,"/ar/projects");
 assert.equal(localeAlternates("en","/projects").canonical,"/en/projects");
 assert.deepEqual(dohaAlternates("ar").languages,dohaAlternates("en").languages);
 assert.equal(dohaAlternates("ar").canonical,"/doha");
 assert.equal(dohaAlternates("en").canonical,"/en/projects/doha-hills");
});
