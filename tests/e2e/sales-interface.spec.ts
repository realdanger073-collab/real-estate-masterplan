import { expect, test } from "@playwright/test";

test("five approved navigation sections and footer contact choices", async ({page}) => {
  await page.goto("/ar/services");
  const nav=page.locator("header nav:visible");
  if (!(await nav.count())) await page.locator("header details summary").click();
  expect(await page.locator("header nav:visible a").allTextContents()).toEqual(["الرئيسية","المشاريع","المخطط العام","الخدمات","المعرض"]);
  if (await page.locator("header details[open]").count()) await page.keyboard.press("Escape");
  const footer=page.getByRole("contentinfo");
  for (const phone of ["0566874411","0557511167","0558279992"]) {
    const item=footer.locator("details").filter({hasText:phone});
    await item.locator("summary").click();
    await expect(item.getByRole("link",{name:"اتصال"})).toHaveAttribute("href","tel:"+phone);
    await expect(item.getByRole("button",{name:"واتساب",exact:true})).toBeVisible();
    await item.locator("summary").click();
  }
});

test("Doha title and compact aerial video", async ({page})=>{
  await page.goto("/ar");
  await expect(page.getByRole("region",{name:"عرض المشروع"}).getByText("الدوحة هيلز",{exact:true})).toBeVisible();
  await expect(page.getByRole("heading",{name:"الدوحة هيلز بالصور"})).toHaveCount(0);
  await expect(page.getByRole("heading",{name:"أحدث العقارات"})).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("المقاولات العامة");
  await expect(page.locator('#contact input[name="email"]')).not.toHaveAttribute("required","");
  await expect(page.locator('#contact input[name="phone"]')).toHaveAttribute("required","");
  await page.goto("/doha");
  const video=page.getByRole("region",{name:"لقطات جوية للموقع"}).locator("video");
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute("controls","");
  expect((await video.boundingBox())!.width).toBeLessThanOrEqual(520);
});
