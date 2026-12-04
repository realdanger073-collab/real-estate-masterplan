import { expect, test } from "@playwright/test";

for (const locale of ["ar", "en"] as const) {
  test(`Riwa 1 photo, concept label and interest journey in ${locale}`, async ({ page }) => {
    const ar = locale === "ar";
    const response = await page.goto(ar ? "/riwa1" : "/en/riwa1");
    expect(response?.ok()).toBeTruthy();
    const hero = page.locator("main > header").first();
    await expect(hero.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(hero.getByText(ar ? "تصوّر معماري توضيحي" : "Illustrative architectural concept")).toBeVisible();
    const photo = hero.locator("img");
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(photo).toHaveAttribute("fetchpriority", "high");
    await hero.getByRole("link", { name: ar ? "سجّل رغبتك بالشراء" : "Register purchase interest" }).click();
    await expect(page).toHaveURL(/#interest$/);
    await expect(page.locator("#interest form")).toBeVisible();
    await expect(page.locator("#interest form input[name=name]")).toHaveAttribute("required", "");
    await expect(page.locator("#interest form input[name=phone]")).toHaveAttribute("required", "");
  });
}

test("the hero and concept label remain readable without JavaScript", async ({ browser }) => {
  test.skip(test.info().project.name !== "chromium-desktop", "Same server-rendered content on all viewports");
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto(new URL("/riwa1", test.info().project.use.baseURL).href);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.getByText("تصوّر معماري توضيحي")).toBeVisible();
    await page.locator("main a[href='#interest']").first().click();
    await expect(page).toHaveURL(/#interest$/);
    await expect(page.locator("#interest form")).toBeVisible();
  } finally {
    await context.close();
  }
});
