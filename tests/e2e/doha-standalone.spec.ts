import { expect, test } from "@playwright/test";

test("the standalone Doha page offers a skippable, once-per-session introduction", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/doha");
  const intro = page.getByRole("dialog", { name: "مقدمة الدوحة هيلز" });
  await expect(intro).toBeVisible();
  await intro.getByRole("button", { name: "تخطي المقدمة" }).click();
  await expect(intro).toBeHidden();
  await expect(page.getByRole("heading", { name: "الدوحة هيلز", exact: true })).toBeVisible();
  await expect(page.locator("section[aria-labelledby=concept-images] ~ section[aria-labelledby=site-photos]")).toHaveCount(1);
  await expect(page.locator("#project-plan")).toBeAttached();
  await expect(page.locator("#contact form").last()).toBeAttached();
  await page.reload();
  await expect(intro).toBeHidden();
});
