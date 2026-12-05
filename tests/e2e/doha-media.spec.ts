import { expect, test } from "@playwright/test";

test("clean hero supports keyboard navigation and preserves aerial video in the project gallery", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const showcase = page.getByRole("region", { name: "Project showcase" });
  const hero = showcase.locator("header.awaed-swipe-hero");
  await expect(hero.locator('img[data-active="true"]')).toHaveAttribute("src", "/doha-hills/site-real-overview.webp");
  await expect(showcase.locator("video")).toHaveCount(0);
  await hero.focus();
  await hero.press("ArrowLeft");
  await expect(hero.locator('img[data-active="true"]')).toHaveAttribute("src", "/doha-hills/site-roads.webp");
  await expect(showcase.getByRole("button", {name:"Play slideshow"})).toHaveCount(0);
  await page.goto("/doha");
  const video = page.getByRole("region",{name:"لقطات جوية للموقع"}).locator("video");
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute("poster", "/doha-hills/site-real-overview-medium.webp");
  await expect(video).toHaveAttribute("controls", "");
  await video.evaluate((element: HTMLVideoElement) => { element.muted = true; return element.play(); });
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0);
});

test("the Arabic project page only shows actual site photographs", async ({ page }) => {
  await page.goto("/doha");
  await expect(page.locator("section[aria-labelledby=concept-images]")).toHaveCount(0);
  const photos=page.locator("section[aria-labelledby=site-photos]");
  await expect(photos.locator("figure")).toHaveCount(3);
  await expect(photos.locator("img").first()).toHaveAttribute("src","/doha-hills/site-real-overview.webp");
});
