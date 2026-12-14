import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const source = readFileSync(new URL("../../next.config.ts", import.meta.url), "utf8");
async function headers(origin) {
  const moduleText = stripTypeScriptTypes(source)
    .replace(/^import .*$/gm, "")
    .replaceAll("process.env.NEXT_PUBLIC_SITE_URL", JSON.stringify(origin));
  const stubs = "const initOpenNextCloudflareForDev=()=>{}, isIndexingEnabled=()=>false, previewPixelOrigin='https://preview.example', previewPixelCspPaths=[], previewPixelCsp=x=>x;\n";
  const config = await import("data:text/javascript;base64," + Buffer.from(stubs+moduleText).toString("base64"));
  return config.default.headers();
}
test("Snap configuration is confined to public production headers and the approved pixel", async () => {
  const rows = await headers("https://awaedreal.sa");
  const approved = "https://tr.snapchat.com/config/sa/fc293884-3598-417c-87ab-9adeb18fc337.js";
  const publicRows = rows.filter(r=>r.headers.some(h=>h.value.includes("tr.snapchat.com")));
  assert.ok(publicRows.some(r=>r.source==="/doha"));
  for(const row of publicRows) {
    assert.match(row.source, /^\/(doha|riwa1|riwa2|ar|en)(\/|$)/);
    assert.ok(!row.source.includes("admin"));
    const policies = row.headers.filter(h=>h.key.startsWith("Content-Security-Policy"));
    assert.equal(policies.length,2);
    for(const {value} of policies) {
      const script = value.split(";").find(s=>s.trim().startsWith("script-src "));
      assert.deepEqual(script.split(" ").filter(s=>s.includes("tr.snapchat.com")), [approved]);
      assert.ok(script.includes("https://sc-static.net"));
    }
  }
  for(const url of ["https://preview.example","http://localhost:3000"])
    assert.ok(!JSON.stringify(await headers(url)).includes("tr.snapchat.com"));
});


test("Google Ads scripts are allowed only on existing public production routes", async () => {
  const origins = ["https://www.googleadservices.com", "https://www.google.com"];
  for (const origin of ["https://awaedreal.sa", "https://preview.example", "http://localhost:3000"]) {
    const rows = await headers(origin);
    for (const row of rows) {
      const publicProduction = origin === "https://awaedreal.sa" && row.source !== "/:path*" && /^\/(doha|riwa1|riwa2|ar|en)(\/|$)/.test(row.source);
      for (const h of row.headers.filter(h => h.key.startsWith("Content-Security-Policy"))) {
        const script = h.value.split(";").find(s => s.trim().startsWith("script-src ")) || "";
        for (const url of origins) assert.equal(script.split(/\s+/).includes(url), publicProduction, `${origin} ${row.source} ${url}`);
        assert.ok(h.value.includes("object-src 'none'"));
        assert.ok(h.value.includes("frame-ancestors 'none'"));
      }
    }
  }
});
