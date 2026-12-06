import { test, expect } from "@playwright/test";
for(const locale of ["ar","en"] as const){
  test("about page supplies a real sales contact and inquiry path without CMS: "+locale,async({page})=>{
    await page.goto("/"+locale+"/about");
    const main=page.locator("main");
    await expect(main.getByRole("heading",{name:locale==="ar"?"من نحن":"About us",exact:true})).toBeVisible();
    await expect(main.getByRole("link",{name:"0566874411",exact:true})).toHaveAttribute("href","tel:0566874411");
    const contact=main.getByRole("link",{name:locale==="ar"?"أرسل استفسارك إلى فريق المبيعات":"Send an enquiry to the sales team",exact:true});
    await expect(contact).toHaveAttribute("href","/"+locale+"#contact");
    await contact.click();
    await expect(page.locator("#contact")).toBeVisible();
    await expect(page).toHaveURL(new RegExp("/"+locale+"#contact$"));
  });
}

for(const locale of ["ar","en"] as const){
  test("services disclose save-before-WhatsApp and offer a localized fallback: "+locale,async({page})=>{
    const ar=locale==="ar";
    await page.goto("/"+locale+"/services");
    const main=page.locator("main");
    await expect(main.getByRole("heading",{name:ar?"خدماتنا":"Our Services",exact:true})).toBeVisible();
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
    await expect(main.getByRole("heading",{name:locale==="ar"?"شراكات التطوير العقاري":"Real estate development partnerships",exact:true})).toBeVisible();
    await expect(main).not.toContainText(/المخطط المرفق|وفق الإعلان|supplied flyer|source plan|مرفق للعبادة|Place of worship/i);
    await expect(main.getByRole("heading",{name:locale==="ar"?"مسجد":"Mosque",exact:true})).toBeVisible();
  });
}

for(const locale of ["ar","en"] as const){
  test("property search uses concise labels and retains filters: "+locale,async({page})=>{
    const ar=locale==="ar";
    await page.goto("/"+locale+"/properties");
    const main=page.locator("main");
    await expect(main.getByLabel(ar?"البحث عن عقار":"Find a property",{exact:true})).toBeVisible();
    await expect(main.getByLabel(ar?"رقم البلك":"Block number",{exact:true})).toBeVisible();
    await expect(main.getByLabel(ar?"رقم القطعة":"Plot number",{exact:true})).toBeVisible();
    await expect(main).not.toContainText(/البحث باللغة الطبيعية|Natural language search|راجع الفلاتر المستخرجة/);
  });
}
