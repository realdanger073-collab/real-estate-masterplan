import { test, expect } from "@playwright/test";
const sizes = [[320,568],[390,844],[768,1024],[1024,768],[1366,768],[1920,1080],[2560,1440],[3440,1440],[3840,2160]];
test.describe("Responsive public layout", () => {
  test.skip(({ isMobile }) => isMobile, "Explicit viewport matrix uses desktop Chromium");
  for (const [width,height] of sizes) {
    test(`layout ${width}x${height}`, async ({ page }, info) => {
      test.setTimeout(120000);
      await page.setViewportSize({width,height});
      for (const route of ["/ar","/en","/ar/properties","/doha"]) {
        const response = await page.goto(route, {waitUntil:"domcontentloaded"});
        expect(response?.ok(), route).toBeTruthy();
        await page.evaluate(() => document.fonts.ready);
        const dimensions = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
          navOverflow: [...document.querySelectorAll("header nav")].filter(el => el.getBoundingClientRect().width > 0).some(el => el.scrollWidth > el.clientWidth + 2),
        }));
        expect(dimensions.document, route).toBeLessThanOrEqual(dimensions.viewport + 2);
        expect(dimensions.body, route).toBeLessThanOrEqual(dimensions.viewport + 2);
        expect(dimensions.navOverflow, route).toBeFalsy();
        await page.screenshot({path:info.outputPath(route.replaceAll("/","-")+".png"),animations:"disabled"});
      }
    });
  }
});
