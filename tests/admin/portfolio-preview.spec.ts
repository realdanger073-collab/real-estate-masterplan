import { expect, test } from "@playwright/test";

for (const locale of ["ar", "en"] as const) {
  const ar = locale === "ar";
  test(`preview portfolio plans stay scoped in ${locale}`, async ({ page, request }) => {
    await request.post("http://127.0.0.1:13912/__fixture/reset");
    expect((await request.post("http://127.0.0.1:13912/rest/v1/project_content", {data: {key:"project:al-bashayer",value:{name_ar:"محطة أرامكو – البشاير",name_en:"Aramco Station – Al Bashayer",published:true,portfolio_visible:true,masterplan_visible:true}}})).ok()).toBeTruthy();
    await page.goto(`/${locale}/masterplan`);
    await page.locator("main details > summary").filter({ hasText: ar ? "خريطة مواقع المشاريع" : "Project locations map" }).click();
    await expect(page.getByRole("region", { name: ar ? "خريطة مشاريع عوايد" : "Awaed projects map" })).toBeVisible();
    await page.getByRole("link", { name: ar ? "التأجير" : "Lease", exact: true }).click();
    const projects = page.getByRole("complementary", { name: ar ? "المشاريع" : "Projects", exact: true });
    await expect(projects.getByRole("link")).toHaveCount(1);
    await projects.getByRole("link").click();
    const shop = ar ? "مغسلة سيارات" : "Car wash";
    await page.getByRole("button", { name: shop, exact: true }).last().click();
    await expect(page.getByRole("dialog").getByRole("heading", { name: shop })).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: ar ? "صفحة المشروع" : "Project page", exact: true }).click();
    await expect(page.getByRole("button", { name: shop, exact: true }).last()).toBeVisible();
    await expect(page.locator("main video")).toHaveCount(2);

    for (const number of [1, 2]) {
      await page.goto(`/${locale}/riwa${number}`);
      await page.getByRole("button", { name: ar ? "البروشور المرجعي" : "Reference brochure", exact: true }).click();
      const outline = ar ? `نطاق رِواء ${number}` : `Riwa ${number} outline`;
      const other = ar ? `نطاق رِواء ${3 - number}` : `Riwa ${3 - number} outline`;
      await expect(page.getByRole("button", { name: outline, exact: true }).last()).toBeVisible();
      await expect(page.getByRole("button", { name: other, exact: true })).toHaveCount(0);
    }
  });
}
