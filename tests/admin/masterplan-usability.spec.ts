import { expect, test } from "@playwright/test";
for (const locale of ["ar","en"] as const) {
  test("Masterplan filter and lazy overview "+locale,async({page,request})=>{
    const ar=locale==="ar";
    await request.post("http://127.0.0.1:13912/__fixture/reset");
    await page.goto("/"+locale+"/masterplan?kind=upcoming");
    const projects=page.getByRole("complementary",{name:ar?"المشاريع":"Projects",exact:true});
    await expect(projects.getByRole("link")).toHaveCount(2);
    const overview=page.getByRole("region",{name:ar?"خريطة مشاريع عوايد":"Awaed projects map"});
    await expect(overview).toHaveCount(0);
    await page.locator("main details > summary").filter({hasText:ar?"خريطة مواقع المشاريع":"Project locations map"}).click();
    await expect(overview).toBeVisible();
    await page.locator("main details > summary").filter({hasText:ar?"خريطة مواقع المشاريع":"Project locations map"}).click();
    await expect(overview).toHaveCount(0);
    await page.getByRole("link",{name:ar?"التأجير":"Lease",exact:true}).click();
    await expect(projects.getByRole("link")).toHaveCount(0);
    await expect(page.getByRole("status").filter({hasText:ar?"لا توجد مشاريع":"No projects are currently available"})).toBeVisible();
    await expect(overview).toHaveCount(0);
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
  });
}
