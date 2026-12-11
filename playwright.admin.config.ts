import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:13100";

export default defineConfig({
  testDir: "./tests/admin",
  outputDir: "test-results/admin",
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  use: { baseURL, trace: "retain-on-failure", actionTimeout: 15_000 },
  projects: [
    { name: "admin-desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "admin-mobile", use: { ...devices["iPhone 13"], browserName: "chromium" } },
    { name: "admin-tablet", use: { ...devices["iPad (gen 7)"], browserName: "chromium" } },
  ],
  webServer: [
    { command: "node tests/admin/supabase-fixture.mjs", url: "http://127.0.0.1:13912/__fixture/state", reuseExistingServer: false },
    {
      command: "node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 13100",
      url: baseURL + "/api/health",
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:13912",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-admin-test-key",
        SUPABASE_SALES_ADMIN_KEY: "local-sales-service-key",
        NEXT_PUBLIC_SITE_URL: baseURL,
        AWAED_TEST_DIST_DIR: ".next-admin-test",
        UPSTASH_REDIS_REST_URL: "",
        UPSTASH_REDIS_REST_TOKEN: "",
        AWAED_RATE_LIMIT_BACKEND: "",
        AWAED_LOCAL_CAD_PREVIEW: "1",
        AWAED_CAMPAIGN_FIXTURE: "1",
        AWAED_RECOVERY_SIGNING_KEY: "synthetic-recovery-test-signing-key-only",
        AWAED_GA4_ENABLED: "1",
      },
    },
  ],
});
