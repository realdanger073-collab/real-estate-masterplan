import { expect, test } from "@playwright/test";
test("mobile menu closes after navigation and identifies the current page", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/en");
  const menu=page.locator("header details");
  await menu.locator("summary").click();
  await expect(menu).toHaveAttribute("open", "");
  await menu.locator('a[href="/en/projects"]').click();
  await expect(page).toHaveURL(/\/en\/projects$/);
  await expect(menu).not.toHaveAttribute("open", "");
  await menu.locator("summary").click();
  await expect(menu.locator('a[href="/en/projects"]')).toHaveAttribute("aria-current","page");
  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open", "");
});