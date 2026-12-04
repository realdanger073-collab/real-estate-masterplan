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

test("retired opening links lead to the project in the requested language", async ({ page }) => {
  for (const [locale, oldPath, target] of [
    ["ar", "/doha/opening", "/doha"],
    ["en", "/doha/opening?lang=en", "/en/projects/doha-hills"],
  ]) {
    await page.goto(`/${locale}`);
    await expect(page.locator('main a[href*="/doha/opening"]')).toHaveCount(0);
    const response = await page.request.get(oldPath, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe(target);
  }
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
