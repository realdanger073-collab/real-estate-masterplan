import assert from "node:assert/strict";
const base = new URL(process.argv[2] || "http://127.0.0.1:13283");
assert.equal(base.protocol, "http:");
assert.equal(base.hostname, "127.0.0.1");
assert.equal(base.pathname, "/");
assert.equal(base.username + base.password + base.search + base.hash, "");
const checks = [];
async function check(name, path, validate) {
  try {
    const response = await fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(30000) });
    const body = await response.text();
    validate(response, body);
    checks.push({name, path, status: response.status, pass: true});
  } catch (error) {
    checks.push({name, path, pass: false, error: String(error.message).slice(0, 160)});
  }
}
await check("health", "/api/health", (r,b) => {
  assert.equal(r.status,200); assert.equal(JSON.parse(b).status,"ok");
  assert.match(r.headers.get("cache-control") || "", /no-store/);
});
await check("QA harness disabled", "/api/qa/tracking", (r,b) => {
  assert.equal(r.status,404); assert.doesNotMatch(b,/GTM-TPVF7CTZ|Test lead/);
});
await check("reviewer workspace inaccessible", "/en/regulator-review/workspace", (r,b) => {
  assert.equal(r.status,404); assert.doesNotMatch(b,/reviewer export/i);
});
await check("guest CSV denied", "/admin/inquiries/export", (r) => {
  assert.equal(r.status,307); assert.doesNotMatch(r.headers.get("content-type") || "",/csv/);
});
await check("admin login private noindex", "/admin/login", (r,b) => {
  assert.equal(r.status,200); assert.match(r.headers.get("x-robots-tag") || "",/noindex/);
  assert.match(r.headers.get("cache-control") || "",/no-store/); assert.doesNotMatch(b,/GTM-TPVF7CTZ/);
});
await check("public policy secure headers", "/en/legal/privacy", (r) => {
  assert.equal(r.status,200); assert.match(r.headers.get("content-security-policy") || "",/frame-ancestors 'none'/);
  assert.equal(r.headers.get("x-frame-options"),"DENY"); assert.match(r.headers.get("strict-transport-security") || "",/max-age=/);
});
await check("hidden project fail closed", "/ar/stations/al-bashayer", (r) => assert.equal(r.status,404));
await check("production robots enabled", "/robots.txt", (r,b) => {
  assert.equal(r.status,200); assert.match(b,/Sitemap: https:\/\/awaedreal\.sa\/sitemap\.xml/i);
  assert.doesNotMatch(b,/Disallow: \/\s*$/m);
});
await check("official sitemap excludes QA", "/sitemap.xml", (r,b) => {
  assert.equal(r.status,200); assert.match(b,/https:\/\/awaedreal\.sa/);
  assert.doesNotMatch(b,/workers\.dev|\/api\/qa\/|\/admin\//);
});
console.log(JSON.stringify({scope:"loopback-only, synthetic database, read-only GET", checks},null,2));
if (checks.some(c=>!c.pass)) process.exitCode=1;
