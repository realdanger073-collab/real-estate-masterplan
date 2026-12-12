import { defineConfig, devices } from "@playwright/test";

const useProductionBuild = process.env.PLAYWRIGHT_USE_BUILD === "1";

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "test-results/public",
  fullyParallel: true,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000",
    trace: "retain-on-failure",
    reducedMotion: "reduce",
  },
  projects: [
    { name: "chromium-desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "chromium-mobile", use: { ...devices["iPhone 13"], browserName: "chromium" } },
    { name: "chromium-tablet", use: { ...devices["iPad (gen 7)"], browserName: "chromium" } },
    ...(process.env.PLAYWRIGHT_WEBKIT === "1"
      ? [{ name: "webkit-mobile", use: { ...devices["iPhone 13"] } }]
      : []),
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: useProductionBuild ? "npm run start -- --hostname 127.0.0.1" : "npm run dev",
    url: "http://127.0.0.1:3000/api/health",
    reuseExistingServer: false,
    env: {
      NEXT_PUBLIC_SITE_URL: useProductionBuild ? "https://qa.example.test" : "http://127.0.0.1:3000",
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      AWAED_LOCAL_CAD_PREVIEW: "0",
      AWAED_TEST_DIST_DIR: useProductionBuild ? ".next" : ".next-public-test",
    },
    timeout: 120_000,
  },
});
