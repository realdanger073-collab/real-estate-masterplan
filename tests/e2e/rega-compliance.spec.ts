import {expect,test} from "@playwright/test";
for(const locale of ["ar","en"] as const){
 test("legal policies and complaint access "+locale,async({page})=>{
  test.setTimeout(90000);
  const ar=locale==="ar";
  await page.goto("/"+locale);
  const nav=page.getByRole("navigation",{name:ar?"السياسات والشكاوى":"Policies and complaints"});
  for(const [slug,title] of [["legal/privacy",ar?"سياسة الخصوصية":"Privacy policy"],["legal/terms",ar?"شروط استخدام المنصة":"Terms of use"],["legal/intellectual-property",ar?"سياسة حقوق الملكية الفكرية":"Intellectual property policy"],["complaints",ar?"مركز الشكاوى":"Complaints centre"],["advertisers",ar?"تسجيل المعلنين":"Advertiser registration"]]){
   await expect(nav.locator('a[href="/'+locale+'/'+slug+'"]')).toBeVisible();
   await page.goto("/"+locale+"/"+slug,{waitUntil:"domcontentloaded"});
   await expect(page.getByRole("heading",{level:1,name:title,exact:true})).toBeVisible();
   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.goto("/"+locale+"/complaints");
  await expect(page.locator("main form")).toHaveCount(2);
  const submit=page.locator("main form").first();
  await expect(submit.locator('input[name="consent"]')).toHaveAttribute("required","");
  await expect(page.locator('input[name="token"]')).toHaveAttribute("type","password");
  await submit.locator('input[name="name"]').fill("QA TEST");
  await submit.locator('input[name="phone"]').fill("0000000000");
  await submit.locator('textarea[name="message"]').fill("Synthetic test complaint, no real data.");
  await submit.locator('input[name="consent"]').check();
  await submit.locator('button[type="submit"],button:not([type])').click();
  await expect(submit.getByRole("alert")).toBeVisible();
  await expect(submit.getByRole("status")).toHaveCount(0);
 });
}
