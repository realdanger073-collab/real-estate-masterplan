import { expect, test } from "@playwright/test";

for (const locale of ["ar", "en"] as const) {
  const ar = locale === "ar";
  test(`public portfolio keeps unapproved local outlines hidden in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}/masterplan`);
    await expect(page.getByRole("region", { name: ar ? "خريطة مشاريع عوايد" : "Awaed projects map" })).toBeVisible();
    await page.getByRole("link", { name: ar ? "التأجير" : "Lease", exact: true }).click();
    const projects = page.getByRole("complementary", { name: ar ? "المشاريع" : "Projects", exact: true });
    await expect(projects.getByRole("link")).toHaveCount(1);
    await projects.getByRole("link").click();
    const shop = ar ? "محل 1" : "Shop 1";
    await expect(page.getByRole("link", { name: ar ? "صفحة المشروع" : "Project page", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: shop, exact: true })).toHaveCount(0);
    await page.getByRole("link", { name: ar ? "صفحة المشروع" : "Project page", exact: true }).click();
    await expect(page.getByRole("button", { name: shop, exact: true })).toHaveCount(0);
    await expect(page.locator("main video")).toHaveCount(2);

    for (const number of [1, 2]) {
      await page.goto(`/${locale}/riwa${number}`);
      const outline = ar ? `حدود رِواء ${number}` : `Riwa ${number} outline`;
      const other = ar ? `حدود رِواء ${3 - number}` : `Riwa ${3 - number} outline`;
      await expect(page.getByRole("button", { name: outline, exact: true })).toHaveCount(0);
      await expect(page.getByRole("button", { name: other, exact: true })).toHaveCount(0);
    }
  });
}
