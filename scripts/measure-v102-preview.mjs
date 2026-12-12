import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const [origin, output, count = "5"] = process.argv.slice(2);
const samples = Number(count);
if (!origin || !output || !Number.isInteger(samples) || samples < 1) {
  throw new Error("Usage: node scripts/measure-v102-preview.mjs <origin> <output-dir> [samples]");
}
const routes = [
  { path: "/ar", action: "استكشف مشاريعنا" },
  { path: "/doha", action: "استكشف المخطط" },
  { path: "/doha_pdf", action: "استكشف المخطط" },
];
await mkdir(output, { recursive: true });

const browser = await chromium.launch();
const results = [];
try {
  for (let trial = 1; trial <= samples; trial++) {
    for (const { path, action } of routes) {
      const context = await browser.newContext({ ...devices["Pixel 7"], reducedMotion: "reduce" });
      try {
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send("Network.enable");
        await cdp.send("Network.emulateNetworkConditions", {
          offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750,
        });
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        await page.addInitScript(() => {
          const metrics = { lcp: null, cls: 0, interaction: null };
          window.awaedLabMetrics = metrics;
          new PerformanceObserver(list => {
            const entry = list.getEntries().at(-1);
            metrics.lcp = { ms: Math.round(entry.startTime), asset: entry.url ? new URL(entry.url).pathname : null, element: entry.element?.tagName };
          }).observe({ type: "largest-contentful-paint", buffered: true });
          let start = 0;
          let last = 0;
          let shift = 0;
          new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
              if (entry.hadRecentInput) continue;
              if (entry.startTime - last >= 1000 || entry.startTime - start >= 5000) {
                start = entry.startTime;
                shift = 0;
              }
              last = entry.startTime;
              shift += entry.value;
              metrics.cls = Math.max(metrics.cls, shift);
            }
          }).observe({ type: "layout-shift", buffered: true });
          new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
              if (entry.interactionId) metrics.interaction = Math.max(metrics.interaction ?? 0, entry.duration);
            }
          }).observe({ type: "event", durationThreshold: 16, buffered: true });
        });

        const captureTrace = trial === 1;
        if (captureTrace) await cdp.send("Tracing.start", {
          categories: "devtools.timeline,loading,blink.user_timing,disabled-by-default-devtools.timeline",
          transferMode: "ReturnAsStream",
        });
        const response = await page.goto(new URL(path, origin).href, { waitUntil: "load", timeout: 60000 });
        if (!response?.ok()) throw new Error(path + " HTTP " + response?.status());
        await page.waitForTimeout(3000); // Same observation period as the V10.1 laboratory run.
        const load = await page.evaluate(() => {
          const navigation = performance.getEntriesByType("navigation")[0];
          const { lcp, cls } = window.awaedLabMetrics;
          return {
            lcp,
            cls,
            ttfb: Math.round(navigation.responseStart),
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
            resources: performance.getEntriesByType("resource").map(entry => ({
              asset: new URL(entry.name).pathname,
              kind: entry.initiatorType,
              bytes: entry.encodedBodySize,
              start: Math.round(entry.startTime),
              end: Math.round(entry.responseEnd),
            })),
          };
        });
        await page.getByRole("link", { name: action, exact: true }).click({ timeout: 15000 });
        await page.waitForTimeout(1000);
        const interactionSampleMs = await page.evaluate(() => window.awaedLabMetrics?.interaction ?? null);
        if (captureTrace) {
          const completed = new Promise(resolve => cdp.once("Tracing.tracingComplete", resolve));
          await cdp.send("Tracing.end");
          const { stream } = await completed;
          const chunks = [];
          let end = false;
          while (!end) {
            const chunk = await cdp.send("IO.read", { handle: stream });
            chunks.push(Buffer.from(chunk.data, chunk.base64Encoded ? "base64" : "utf8"));
            end = chunk.eof;
          }
          await cdp.send("IO.close", { handle: stream });
          await writeFile(join(output, path.slice(1) + "-trace.json"), Buffer.concat(chunks));
        }
        results.push({ path, trial, ...load, interactionSampleMs });
        console.log(JSON.stringify({ path, trial, lcp: load.lcp?.ms, ttfb: load.ttfb, cls: load.cls, interactionSampleMs }));
        await writeFile(join(output, "samples.json"), JSON.stringify(results, null, 2) + "\n");
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
