import { expect, test } from "@playwright/test";

for (const locale of ["ar", "en"] as const) {
  const ar = locale === "ar";
  test(`public portfolio keeps unapproved local outlines hidden in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}/masterplan`);
    await page.locator("main details > summary").filter({ hasText: ar ? "خريطة مواقع المشاريع" : "Project locations map" }).click();
    await expect(page.getByRole("region", { name: ar ? "خريطة مشاريع عوايد" : "Awaed projects map" })).toBeVisible();
    await page.getByRole("link", { name: ar ? "التأجير" : "Lease", exact: true }).click();
    const projects = page.getByRole("complementary", { name: ar ? "المشاريع" : "Projects", exact: true });
    await expect(projects.getByRole("link")).toHaveCount(0);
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
