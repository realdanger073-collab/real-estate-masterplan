import { test, expect } from "@playwright/test";
for(const locale of ["ar","en"] as const){
  test("about page supplies a real sales contact and inquiry path without CMS: "+locale,async({page})=>{
    await page.goto("/"+locale+"/about");
    const main=page.locator("main");
    await expect(main.getByRole("heading",{name:locale==="ar"?"من نحن":"About us",exact:true})).toBeVisible();
    await expect(main.getByRole("link",{name:"0566874411",exact:true})).toHaveAttribute("href","tel:0566874411");
    const contact=main.getByRole("link",{name:locale==="ar"?"أرسل استفسارك إلى فريق المبيعات":"Send an enquiry to the sales team",exact:true});
    await expect(contact).toHaveAttribute("href","#contact");
    await contact.click();
    await expect(page.locator("#contact")).toBeVisible();
    await expect(page).toHaveURL(new RegExp("/"+locale+"/about#contact$"));
  });
}

for(const locale of ["ar","en"] as const){
  test("services disclose save-before-WhatsApp and offer a localized fallback: "+locale,async({page})=>{
    const ar=locale==="ar";
    await page.goto("/"+locale+"/services");
    const main=page.locator("main");
    await expect(main.getByRole("heading",{name:ar?"خدماتنا العقارية":"Our real estate services",exact:true})).toBeVisible();
    const investment=main.getByRole("heading",{name:ar?"الاستثمار العقاري":"Real Estate Investment",exact:true});
    await expect(investment).toBeVisible();
    const action=investment.locator("..").getByRole("button",{name:ar?"استفسر عبر واتساب":"Enquire via WhatsApp",exact:true});
    await expect(action).toBeEnabled();
    await action.click();
    const dialog=page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('input[name="name"]')).toHaveAttribute("required","");
    await expect(dialog.locator('input[name="phone"]')).toHaveAttribute("required","");
    await expect(dialog.getByRole("button",{name:ar?"متابعة إلى واتساب":"Continue to WhatsApp"})).toBeVisible();
    await dialog.getByRole("button",{name:ar?"إغلاق النموذج":"Close form"}).click();
    await expect(dialog).not.toBeVisible();
  });
}

for(const locale of ["ar","en"] as const){
  test("homepage has institutional property copy rather than source notes: "+locale,async({page})=>{
    await page.goto("/"+locale);
    const main=page.locator("main");
    await expect(main.locator("a[href$='/services#partnerships']")).toBeVisible();
    await expect(main).not.toContainText(/المخطط المرفق|وفق الإعلان|supplied flyer|source plan|مرفق للعبادة|Place of worship/i);
    await expect(main.getByRole("heading",{name:locale==="ar"?"مسجد":"Mosque",exact:true})).toHaveCount(0);
  });
}

for(const locale of ["ar","en"] as const){
  test("property search uses concise labels and retains filters: "+locale,async({page})=>{
    const ar=locale==="ar";
    await page.goto("/"+locale+"/properties");
    const main=page.locator("main");
    await expect(main.getByLabel(ar?"البحث عن عقار":"Find a property",{exact:true})).toBeVisible();
    await expect(main.getByLabel(ar?"رقم البلك":"Block number",{exact:true})).toBeHidden();
    await main.locator("details.lab-search-panel > summary").click();
    await expect(main.getByLabel(ar?"رقم البلك":"Block number",{exact:true})).toBeVisible();
    await expect(main.getByLabel(ar?"رقم القطعة":"Plot number",{exact:true})).toBeVisible();
    await expect(main).not.toContainText(/البحث باللغة الطبيعية|Natural language search|راجع الفلاتر المستخرجة/);
  });
}

for(const locale of ["ar","en"] as const){
  test("approved corporate identity and hidden default portfolio: "+locale,async({page})=>{
    test.setTimeout(90_000);
    const ar=locale==="ar";
    for(const path of ["/about"]){
      await page.goto("/"+locale+path);
      const main=page.locator("main");
      await expect(main.getByRole("heading",{name:ar?"رؤيتنا":"Our vision",exact:true})).toBeVisible();
      await expect(main.getByRole("heading",{name:ar?"رسالتنا":"Our mission",exact:true})).toBeVisible();
      await expect(main.locator(".lab-values-strip li")).toHaveCount(5);
      await expect(main.locator('a[href$="/services"]')).toBeVisible();
      await expect(main).toContainText(ar?"نُسوّق الفرص ونصنع القيمة":"We market opportunities and create value");
      await expect(main.locator('a[href*="al-bashayer"]')).toHaveCount(0);
      const localizedContent = page.locator(".awaed-public");
      await expect(localizedContent).toHaveAttribute("lang", locale);
      await expect(localizedContent).toHaveAttribute("dir", ar ? "rtl" : "ltr");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
    }
    await page.goto("/"+locale+"/projects");
    await expect(page.locator(".lab-catalog-feature h2,.lab-catalog-grid article h3")).toHaveText(
      ar ? ["الدوحة هيلز", "رواء 1", "رواء 2", "ذهبان"] : ["Doha Hills", "Riwa 1", "Riwa 2", "Dhahban"],
    );
    await page.goto("/"+locale+"/masterplan?project=al-bashayer");
    await expect(page.locator('main a[href*="project=al-bashayer"]')).toHaveCount(0);
    await page.goto("/"+locale+"/gallery");
    await expect(page.locator('main video[src*="albashayer"]')).toHaveCount(0);
    await page.goto("/"+locale+"/stations/al-bashayer");
    await expect(page.locator("#project-plan")).toHaveCount(0);
  });
}
