const base = (process.env.SMOKE_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const routes = ["/", "/ar", "/en", "/ar/masterplan", "/en/masterplan", "/admin/login", "/api/health"];
let failed = false;
for (const route of routes) {
  try {
    const response = await fetch(new URL(route, base), { redirect: "manual" });
    const acceptable = response.status < 500;
    console.log(`${acceptable ? "PASS" : "FAIL"} ${route} — HTTP ${response.status}`);
    if (!acceptable) failed = true;
  } catch (error) {
    failed = true;
    console.error(`FAIL ${route} — ${error instanceof Error ? error.message : "request failed"}`);
  }
}
if (failed) process.exitCode = 1;
else console.log("Route smoke checks passed (HTTP availability only; not an end-to-end browser test).");
