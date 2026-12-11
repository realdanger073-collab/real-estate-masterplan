import { expect, test } from "@playwright/test";

test("five approved navigation sections and footer contact choices", async ({page}) => {
  await page.goto("/ar/services");
  const nav=page.locator("header nav:visible");
  if (!(await nav.count())) await page.locator("header details summary").click();
  expect(await page.locator("header nav:visible > a").allTextContents()).toEqual(["الرئيسية","المشاريع","الخدمات","من نحن","المعرض"]);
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
  await expect(page.locator(".lab-masthead-visual").getByText("الدوحة هيلز",{exact:true})).toBeVisible();
  await expect(page.getByRole("heading",{name:"الدوحة هيلز بالصور"})).toHaveCount(0);
  await expect(page.getByRole("heading",{name:"أحدث العقارات"})).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("المقاولات العامة");
  await page.goto("/ar/about");
  await expect(page.locator('#contact input[name="email"]')).not.toHaveAttribute("required","");
  await expect(page.locator('#contact input[name="phone"]')).toHaveAttribute("required","");
  await page.goto("/doha");
  const video=page.getByRole("region",{name:"لقطات جوية للموقع"}).locator("video");
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute("controls","");
  expect((await video.boundingBox())!.width).toBeLessThanOrEqual(520);
});

// The shared footer must remain readable, not merely present in the DOM.
for (const locale of ["ar", "en"] as const) {
  test(`shared footer stays visible across ${locale} routes`, async ({page}) => {
    test.setTimeout(90_000);
    const ar = locale === "ar";
    for (const path of [`/${locale}`, `/${locale}/services`, `/${locale}/gallery`, `/${locale}/masterplan`, ar ? "/doha" : "/en/projects/doha-hills"]) {
      await page.goto(path);
      const footer = page.getByRole("contentinfo");
      await expect(footer).toHaveCount(1);
      await footer.scrollIntoViewIfNeeded();
      await expect(footer).toHaveCSS("background-color", "rgb(3, 31, 53)");
      await expect(footer).toHaveCSS("color", "rgb(255, 255, 255)");
      await expect(footer.getByRole("link", {name: ar ? "تواصل معنا" : "Contact us", exact:true})).toHaveAttribute("href", `/${locale}/about#contact`);
      for (const phone of ["0566874411", "0557511167", "0558279992"]) {
        await expect(footer.locator("summary").filter({hasText:phone})).toBeVisible();
      }
      const links = footer.getByRole("navigation", {name:ar ? "روابط الموقع" : "Site links"});
      for (const suffix of ["", "/projects", "/properties", "/about", "/services", "/gallery", "/offers"]) {
        await expect(links.locator(`a[href="/${locale}${suffix}"]`)).toBeVisible();
      }
      expect(await footer.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
    }
  });
}


for (const locale of ["ar", "en"] as const) {
  test(`each footer number reveals its own contact choices in ${locale}`, async ({page}) => {
    const ar = locale === "ar";
    await page.goto(`/${locale}`);
    const footer = page.getByRole("contentinfo");
    const numbers = ["0566874411", "0557511167", "0558279992"];
    const details = footer.locator('details[name="awaed-footer-contact"]');
    await expect(details).toHaveCount(3);
    await expect(details.filter({has:page.locator("summary:visible")})).toHaveCount(3);
    for (const phone of numbers) {
      const item = details.filter({hasText:phone});
      const summary = item.locator("summary");
      await expect(summary).toBeVisible();
      await summary.click();
      await expect(item.getByRole("link",{name:ar?"اتصال":"Call",exact:true})).toHaveAttribute("href","tel:"+phone);
      const whatsapp = item.getByRole("button",{name:ar?"واتساب":"WhatsApp",exact:true});
      await expect(whatsapp).toBeVisible();
      await whatsapp.click();
      const dialog = page.getByRole("dialog",{name:ar?"تواصل مباشر مع المبيعات":"Contact sales directly"});
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('input[name="name"]')).toHaveAttribute("required","");
      await expect(dialog.locator('input[name="phone"]')).toHaveAttribute("required","");
      await expect(dialog.locator('a[href*="wa.me"]')).toHaveCount(0);
      await dialog.getByRole("button",{name:ar?"إغلاق النموذج":"Close form"}).click();
      await expect(dialog).toBeHidden();
    }
    await expect(details.locator("summary")).toHaveCount(3);
    expect(await footer.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
  });
}
