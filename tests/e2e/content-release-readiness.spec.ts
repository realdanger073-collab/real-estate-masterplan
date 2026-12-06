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
