import { chromium, devices } from "playwright";

const origin = process.argv[2];
if (!origin) throw new Error("Pass the site origin to measure.");
const destinations = [
  { path: "/ar", action: "استكشف مشاريعنا" },
  { path: "/doha", action: "استكشف المخطط" },
  { path: "/doha_pdf", action: "استكشف المخطط" },
];
const browser = await chromium.launch();
try {
  for (const [profile, options] of [
    ["desktop", { viewport: {width: 1440, height: 900} }],
    ["tablet", { ...devices["iPad Mini"] }],
    ["mobile", { ...devices["Pixel 7"] }],
  ]) {
    for (const { path, action } of destinations) {
      const context = await browser.newContext({ ...options, reducedMotion: "reduce" });
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750,
      });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: profile === "desktop" ? 2 : 4 });
      await page.addInitScript(() => {
        window.measurements = { lcp: null, cls: 0, interaction: null };
        new PerformanceObserver((list) => {
          window.measurements.lcp = Math.round(list.getEntries().at(-1).startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
        let start = 0, end = 0, session = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.hadRecentInput) continue;
            if (!session || entry.startTime - end >= 1000 || entry.startTime - start >= 5000) {
              start = entry.startTime;
              session = 0;
            }
            end = entry.startTime;
            session += entry.value;
            window.measurements.cls = Math.max(window.measurements.cls, session);
          }
        }).observe({ type: "layout-shift", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.interactionId) window.measurements.interaction = Math.max(window.measurements.interaction ?? 0, entry.duration);
          }
        }).observe({ type: "event", durationThreshold: 16, buffered: true });
      });
      const response = await page.goto(origin + path, { waitUntil: "load", timeout: 60000 });
      await page.waitForTimeout(3000);
      if (!response?.ok()) throw new Error(path + " HTTP " + response?.status());
      const rendering = await page.evaluate(() => ({
        lcp: window.measurements.lcp,
        cls: window.measurements.cls,
        ttfb: Math.round(performance.getEntriesByType("navigation")[0].responseStart),
        initialScriptRequests: performance.getEntriesByType("resource")
          .filter((item) => item.initiatorType === "script" && item.startTime < performance.getEntriesByType("navigation")[0].loadEventEnd).length,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      }));
      await page.getByRole("link", { name: action, exact: true }).click({ timeout: 15000 });
      await page.waitForTimeout(1000);
      const interactionSampleMs = await page.evaluate(() => window.measurements?.interaction ?? null);
      console.log(JSON.stringify({ profile, path, ...rendering, interactionSampleMs }));
      await context.close();
    }
  }
} finally {
  await browser.close();
}
