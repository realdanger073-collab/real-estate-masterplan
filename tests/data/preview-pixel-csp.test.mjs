import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {stripTypeScriptTypes} from "node:module";
const source=await readFile(new URL("../../lib/preview-pixel-csp.ts",import.meta.url),"utf8");
const m=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(source)).toString("base64"));
const base="default-src 'self'; script-src 'self' https://www.googletagmanager.com; object-src 'none'; frame-ancestors 'none'";
test("preview requires exact origin and explicit opt-in; production is unchanged",()=>{
 for(const [origin,flag] of [["https://awaedreal.sa","1"],["https://www.awaedreal.sa","1"],[m.previewPixelOrigin,"0"],[m.previewPixelOrigin,undefined],[m.previewPixelOrigin+".evil.test","1"]])
 assert.equal(m.previewPixelCsp(base,origin,flag,"/doha"),base);
});
test("public preview route grants only documented vendor script origins",()=>{
 const result=m.previewPixelCsp(base,m.previewPixelOrigin,"1","/doha");
 assert.equal(result,base.replace("https://www.googletagmanager.com","https://www.googletagmanager.com "+m.previewPixelSources.join(" ")));
 assert.equal(m.previewPixelCsp(result,m.previewPixelOrigin,"1","/doha"),result);
 assert.ok(!result.includes("https://*"));
 assert.equal(m.previewPixelCsp(base,m.previewPixelOrigin,"1","/doha_pdf"),result);
});
test("private and unknown routes never receive expanded CSP",()=>{
 for(const path of ["/admin","/admin/login","/ar/admin","/api/health","/invite","/r/test","/doha/opening","/en/projects/private"])
 assert.equal(m.previewPixelCsp(base,m.previewPixelOrigin,"1",path),base);
});
