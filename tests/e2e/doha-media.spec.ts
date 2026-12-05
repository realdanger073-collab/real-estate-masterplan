import { expect, test } from "@playwright/test";

test("clean hero supports keyboard navigation and preserves aerial video in the project gallery", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const showcase = page.getByRole("region", { name: "Project showcase" });
  const hero = showcase.locator("header.awaed-swipe-hero");
  await expect(hero.locator('img[data-active="true"]')).toHaveAttribute("src", "/doha-hills/concept-overview.webp");
  await expect(showcase.locator("video")).toHaveCount(0);
  await hero.focus();
  await hero.press("ArrowLeft");
  await expect(hero.locator('img[data-active="true"]')).toHaveAttribute("src", "/doha-hills/concept-street.webp");
  await expect(showcase.getByRole("button", {name:"Play slideshow"})).toHaveCount(0);
  await page.goto("/doha");
  const video = page.getByRole("region",{name:"لقطات جوية للموقع"}).locator("video");
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute("poster", "/doha-hills/site-overview-medium.webp");
  await expect(video).toHaveAttribute("controls", "");
  await video.evaluate((element: HTMLVideoElement) => { element.muted = true; return element.play(); });
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0);
});

test("the Arabic project page distinguishes site photos from future concepts", async ({ page }) => {
  await page.goto("/doha");
  const photos = page.getByRole("region", { name: "لقطات جوية للموقع" });
  const concepts = page.getByRole("region", { name: "تصوّرات مستقبلية توضيحية" });
  await expect(page.locator("section[aria-labelledby=concept-images] ~ section[aria-labelledby=site-photos]")).toHaveCount(1);
  await expect(photos.locator("figure")).toHaveCount(3);
  await expect(concepts.locator("figure")).toHaveCount(3);
  await concepts.scrollIntoViewIfNeeded();
  await expect(concepts.locator("img").first()).toHaveJSProperty("complete", true);
  await expect.poll(() => concepts.locator("img").first().evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});
