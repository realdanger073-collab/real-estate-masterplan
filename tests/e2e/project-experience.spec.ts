import { expect, test } from "@playwright/test";

test("Riwa project routes use the correct language and purchase form", async ({ page }) => {
  for (const project of [1, 2]) {
    await page.goto(`/riwa${project}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`رواء ${project}`);
    await expect(page.locator("#interest form")).toBeVisible();
    await page.getByRole("link", { name: /English|الإنجليزية/ }).first().click();
    await expect(page).toHaveURL(new RegExp(`/en/riwa${project}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Riwa ${project}`);
    await expect(page.locator(".awaed-public")).toHaveAttribute("dir", "ltr");
  }
});

test("opening countdown follows Saudi opening hours and final closing", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-15T13:59:58Z") });
  await page.goto("/doha/opening");
  await expect(page.getByText(/15–17 ديسمبر 2026/)).toBeVisible();
  await page.getByRole("link", { name: "English" }).click();
  await expect(page.getByRole("main")).toHaveAttribute("dir", "ltr");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Doha Hills Opening");
  await expect(page.getByText(/December 15–17, 2026/)).toBeVisible();
  await page.getByRole("link", { name: "العربية" }).click();
  await page.clock.setFixedTime(new Date("2026-12-15T14:00:00Z"));
  await page.clock.runFor(1000);
  await expect(page.getByText(/الافتتاح مفتوح الآن/)).toBeVisible();
  await page.clock.setFixedTime(new Date("2026-12-15T18:00:00Z"));
  await page.clock.runFor(1000);
  await expect(page.getByText(/مغلق الآن/)).toBeVisible();
  await page.clock.setFixedTime(new Date("2026-12-17T18:00:00Z"));
  await page.clock.runFor(1000);
  await expect(page.getByText(/اختتمت فعاليات الافتتاح/)).toBeVisible();
});


test("station pages present separate commercial enquiries and alternate languages", async ({ page }) => {
  for (const [slug, name, message] of [
    ["al-bashayer", "Aramco Station – Al Bashayer", "leasing a retail unit"],
    ["dhahban", "Dhahban Station", "buying the Dhahban Station project"],
  ]) {
    await page.goto(`/ar/stations/${slug}`);
    await page.getByRole("link", { name: "التبديل إلى الإنجليزية" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page.locator('#contact textarea[name="message"]')).toHaveValue(new RegExp(message));
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/en/stations/${slug}$`));
  }
});
