import { setTimeout as delay } from "node:timers/promises";
import { writeFile } from "node:fs/promises";

const origin = "https://awaed-real-estate-preview.realdanger073.workers.dev";
const checks = [
  ["/api/health", 200],
  ["/ar", 200],
  ["/en", 200],
  ["/doha", 200],
  ["/doha_pdf", 200],
  ["/ar/masterplan", 200],
  ["/ar/gallery", 200],
  ["/en/legal/terms", 200],
  ["/ar/upcoming/riwa-1", 200],
  ["/en/upcoming/riwa-2", 200],
  ["/en/stations/dhahban", 200],
  ["/admin/login", 200],
  ["/en/regulator-review/login", 200],
  ["/en/regulator-review/workspace", 404],
  ["/robots.txt", 200],
];

async function checkPath([path, expected]) {
  const started = performance.now();
  try {
    const response = await fetch(origin + path, {
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
      headers: {
        accept: path.includes(".") || path.startsWith("/api/") ? "*/*" : "text/html",
        "user-agent": "Awaed-Preview-QA/read-only",
      },
    });
    const firstByteMs = Math.round(performance.now() - started);
    const body = await response.text();
    return {
      path, expected, status: response.status, passed: response.status === expected,
      firstByteMs, totalMs: Math.round(performance.now() - started),
      ray: response.headers.get("cf-ray"),
      documentCache: response.headers.get("x-awaed-preview-cache"),
      cloudflareError: response.status >= 500 ? body.match(/\b(1102|1105)\b/)?.[1] ?? null : null,
    };
  } catch (error) {
    return { path, expected, passed: false, error: error.name };
  }
}

const startedAt = new Date().toISOString();
const rows = [];
for (const concurrency of [1, 2, 3]) {
  const round = [];
  for (let offset = 0; offset < checks.length; offset += concurrency) {
    const batch = checks.slice(offset, offset + concurrency);
    round.push(...await Promise.all(batch.map(checkPath)));
    if (round.filter(item => !item.passed).length >= 2) break;
    await delay(400);
  }
  rows.push({ concurrency, checks: round });
  if (round.some(item => !item.passed)) break;
  await delay(1500);
}
const result = {
  startedAtUtc: startedAt,
  completedAtUtc: new Date().toISOString(),
  maximumConcurrency: 3,
  passed: rows.length === 3 && rows.every(row => row.checks.length === checks.length && row.checks.every(item => item.passed)),
  rounds: rows,
};
if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify({
  passed: result.passed,
  rounds: rows.map(row => ({
    concurrency: row.concurrency,
    passed: row.checks.filter(item => item.passed).length,
    failures: row.checks.filter(item => !item.passed),
    cacheHits: row.checks.filter(item => item.documentCache === "HIT").length,
  })),
}));
if (!result.passed) process.exitCode = 1;
