import { expect, test } from "@playwright/test";

test("the standalone Doha page shows the project immediately with motion enabled", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/doha");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "الدوحة هيلز", exact: true })).toBeVisible();
  await expect(page.locator("section[aria-labelledby=concept-images] ~ section[aria-labelledby=site-photos]")).toHaveCount(1);
  await expect(page.locator("#project-plan")).toBeAttached();
  await expect(page.locator("#contact form").last()).toBeAttached();
});
