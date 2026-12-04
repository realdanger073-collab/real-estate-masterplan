import { expect, test } from "@playwright/test";

test("reduced motion keeps Doha media still until the visitor starts it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  const showcase = page.getByRole("region", { name: "Project showcase" });
  const play = showcase.getByRole("button", { name: "Play slideshow" });
  await expect(play).toBeVisible();
  await expect(showcase.locator("video")).toHaveCount(0);

  await play.click();
  await expect(showcase.locator("img")).toHaveAttribute("src", "/doha-hills/concept-overview.webp");
  await showcase.getByRole("button", { name: "A vision for Doha Hills" }).click();
  await expect(showcase.getByText("ILLUSTRATIVE CONCEPT", { exact: true })).toBeVisible();
  await expect(showcase.locator("video")).toHaveCount(0);

  await showcase.getByRole("button", { name: "Watch aerial site video" }).click();
  const video = showcase.locator("video");
  await expect(video).toHaveAttribute("poster", "/doha-hills/site-overview-medium.webp");
  await expect(video).toHaveAttribute("controls", "");
  await video.evaluate((element: HTMLVideoElement) => {
    element.muted = true;
    return element.play();
  });
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0);
  await showcase.getByRole("button", { name: "Hide aerial video" }).click();
  await expect(video).toHaveCount(0);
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
