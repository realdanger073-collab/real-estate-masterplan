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

test("Doha masterplan opens local parcel drawing before geographic resources",async({page,request})=>{
  await request.post("http://127.0.0.1:13912/__fixture/reset");
  expect((await request.post("http://127.0.0.1:13912/__fixture/doha-published")).ok()).toBeTruthy();
  const style="https://tiles.openfreemap.org/styles/liberty";
  let geographicRequests=0;
  await page.route(style,route=>{geographicRequests++;return route.fulfill({json:{version:8,glyphs:"https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",sources:{},layers:[{id:"background",type:"background"}]}})});
  await page.route("https://tiles.openfreemap.org/fonts/**",route=>route.fulfill({body:""}));
  await page.goto("/en/masterplan?project=doha-hills");
  const plan=page.getByRole("region",{name:"Residential plan",exact:true});
  await expect(plan.getByRole("button",{name:"Show geographic map",exact:true})).toBeVisible();
  await expect(plan.locator("svg[aria-label=\"Reference residential plot boundaries\"] g[role=button]")).toHaveCount(71);
  await expect(plan.locator("canvas")).toHaveCount(0);
  expect(geographicRequests).toBe(0);
  const thumbs=page.getByRole("complementary",{name:"Projects",exact:true}).locator("img");
  await expect(thumbs.first()).toHaveAttribute("sizes","80px");
  await expect(thumbs.first()).toHaveAttribute("srcset",/masterplan-doha-hills-160/);
  await plan.getByRole("button",{name:"Show geographic map",exact:true}).click();
  await expect(plan.locator("canvas")).toHaveCount(1,{timeout:30000});
  expect(geographicRequests).toBeGreaterThan(0);
  await plan.getByRole("button",{name:"Show local engineering plan",exact:true}).click();
  await expect(plan.locator("canvas")).toHaveCount(0);
  await expect(plan.locator("svg[aria-label=\"Reference residential plot boundaries\"] g[role=button]")).toHaveCount(71);
});
