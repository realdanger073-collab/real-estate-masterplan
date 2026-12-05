import { expect, test } from "@playwright/test";

test("GIS plot boundaries and individual facility labels retain plot selection and recorded areas", async ({ page, request }, info) => {
  const fixture = "http://127.0.0.1:13912";
  expect((await request.post(fixture + "/__fixture/reset")).ok()).toBeTruthy();
  expect((await request.post(fixture + "/__fixture/doha-published")).ok()).toBeTruthy();
  const ar=info.project.name.includes("mobile");
  await page.route("https://tiles.openfreemap.org/styles/liberty", route => route.fulfill({
    json: { version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf", sources: {}, layers: [] },
  }));
  await page.goto(ar ? "/doha" : "/en/projects/doha-hills");
  const plan=page.getByRole("region",{name:ar?"المخطط السكني":"Residential plan"});
  await expect(plan.getByText(ar?"حدود القطع والمرافق من ملفات GIS؛ الشوارع والأبعاد من CAD بإسناد تقريبي. بانتظار الاعتماد المساحي.":"Plot and facility boundaries from GIS; roads and dimensions retain approximate CAD alignment. Pending survey approval.",{exact:true})).toBeAttached({timeout:30000});
  await expect(plan.locator("canvas").first()).toBeAttached({timeout:30000});
  await plan.getByRole("button",{name:ar?"المخطط المرسوم":"Schematic plan",exact:true}).click();
  const svg=plan.locator("svg[aria-label]").first();
  await expect(svg.locator("g[role=button]")).toHaveCount(71);
  for(const name of ar?["حديقة","مسجد","رياض أطفال","مركز تجاري"]:["Garden","Mosque","Kindergarten","Commercial center"]){
    await expect(svg.getByText(name,{exact:true})).toBeAttached();
  }
  const first=svg.locator("g[role=button]").first();
  await first.focus();
  await page.keyboard.press("Enter");
  const dialog=page.getByRole("dialog",{name:ar?"تفاصيل القطع":"Plot details"});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(ar?/المساحة المدونة/:/Recorded area/)).toBeVisible();
  await expect(dialog.getByText(ar?/السعر المبدئي/:/Preliminary price/)).toBeVisible();
  await dialog.getByRole("button",{name:ar?"إغلاق تفاصيل القطع":"Close plot details"}).click();
  await expect(dialog).toBeHidden();
  await plan.getByRole("button",{name:ar?"الخريطة الجغرافية":"Geographic map",exact:true}).click();
  await expect(plan.locator("canvas").first()).toBeAttached({timeout:30000});
});
