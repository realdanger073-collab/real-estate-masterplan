import { test, expect } from "@playwright/test";

test("about renders without hydration errors and opens WhatsApp form", async ({page}) => {
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("/en/about");
  await expect(page.getByRole("heading",{name:"About us",exact:true})).toBeVisible();
  const open=page.getByRole("button",{name:"Contact sales directly on WhatsApp",exact:true}).first();
  await expect(open).toBeEnabled();
  await open.click();
  await expect(page.getByRole("dialog",{name:"Contact sales directly"})).toBeVisible();
  expect(errors).toEqual([]);
});
test("document language follows direct navigation and language switch",async({page})=>{
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  await expect(page.locator("html")).toHaveAttribute("dir","ltr");
  await page.locator('a[hreflang="ar"]').first().click();
  await expect(page.locator("html")).toHaveAttribute("lang","ar");
  await expect(page.locator("html")).toHaveAttribute("dir","rtl");
});
