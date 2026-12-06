import { defineConfig, devices } from "@playwright/test";

// Isolated browser suite: no real site, analytics account or database traffic.
export default defineConfig({
  testDir: "./tests/marketing",
  workers: 1,
  timeout: 90000,
  expect: { timeout: 15000 },
  reporter: process.env.CI ? "github" : "list",
  use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:13200", serviceWorkers: "block", trace: "retain-on-failure" },
  webServer: {
    command: "node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 13200",
    url: "http://127.0.0.1:13200/api/health",
    reuseExistingServer: false,
    timeout: 120000,
    env: {
      NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:13200",
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      SUPABASE_SALES_ADMIN_KEY: "",
      AWAED_TEST_DIST_DIR: ".next-marketing-test",
      AWAED_GA4_ENABLED: "1",
      AWAED_INDEXING_ENABLED: "0",
      // Enable only the consent UI using a synthetic key. Browser requests to
      // the campaign event API are intercepted; no database is configured.
      AWAED_MARKETING_ENABLED: "1",
      AWAED_MARKETING_SIGNING_KEY: "isolated-browser-fixture-not-a-production-secret",
      UPSTASH_REDIS_REST_URL: "",
      UPSTASH_REDIS_REST_TOKEN: "",
      AWAED_RATE_LIMIT_BACKEND: "",
    },
  },
});
