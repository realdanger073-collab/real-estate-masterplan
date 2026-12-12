import { expect, test } from "@playwright/test";

for (const locale of ["ar", "en"] as const) {
  const ar = locale === "ar";
  test(`public portfolio keeps unapproved local outlines hidden in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}/masterplan`);
    await expect(page).toHaveURL(new RegExp(`/${locale}/masterplan$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(ar ? "المخطط العام لمشاريع عوايد" : "Awaed projects masterplan");
    await expect(page.locator('aside a[href*="al-bashayer"]')).toHaveCount(0);
    await page.goto(`/${locale}`);
    await expect(page.locator('main a[href*="/masterplan"]')).toHaveCount(0);
    await expect(page.locator(`footer a[href="/${locale}/masterplan"]`)).toBeVisible();
    const station = await page.goto(`/${locale}/stations/al-bashayer`);
    expect(station?.status()).toBe(404);
    await expect(page.locator("#project-plan")).toHaveCount(0);

    await page.goto(`/${locale}/stations/dhahban`);
    await expect(page.locator("#project-plan")).toBeVisible();
    await expect(page.getByRole("region", { name: ar ? "المخطط التفاعلي" : "Interactive plan", exact: true })).toHaveCount(0);

    for (const number of [1, 2]) {
      await page.goto(`/${locale}/riwa${number}`);
      const outline = ar ? `حدود رِواء ${number}` : `Riwa ${number} outline`;
      const other = ar ? `حدود رِواء ${3 - number}` : `Riwa ${3 - number} outline`;
      await expect(page.getByRole("button", { name: outline, exact: true })).toHaveCount(0);
      await expect(page.getByRole("button", { name: other, exact: true })).toHaveCount(0);
    }
  });
}
