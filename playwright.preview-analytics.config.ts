import { defineConfig } from "@playwright/test";
import base from "./playwright.admin.config";
const servers=Array.isArray(base.webServer)?base.webServer:[base.webServer!];
export default defineConfig({
  ...base,
  testDir:"./tests/preview-analytics",
  outputDir:"test-results/preview-analytics",
  projects:base.projects?.filter(project=>project.name==="admin-desktop"),
  webServer:servers.map(server=>server.command.includes("next dev")?{
    ...server,env:{...server.env,NEXT_PUBLIC_SITE_URL:"https://awaed-real-estate-preview.realdanger073.workers.dev",
      AWAED_GA4_ENABLED:"0",AWAED_PREVIEW_GTM_QA:"1",AWAED_PREVIEW_PIXEL_CSP:"1",AWAED_TEST_DIST_DIR:".next-preview-analytics-test"}
  }:server),
});
