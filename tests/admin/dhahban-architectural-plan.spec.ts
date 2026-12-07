import {expect,test} from "@playwright/test";

for (const locale of ["ar","en"] as const) {
  test(`Dhahban architectural plan is selectable on both routes (${locale})`, async ({page,request}) => {
    await request.post("http://127.0.0.1:13912/__fixture/reset");
    for (const route of [`/${locale}/stations/dhahban`, `/${locale}/masterplan?project=dhahban`]) {
      await page.goto(route);
      const plan = page.getByRole("region", {name:locale==="ar"?"المخطط التفاعلي":"Interactive plan",exact:true});
      await expect(plan).toBeVisible();
      await expect(plan.locator("svg polygon")).toHaveCount(21);
      const label=locale==="ar"?"مظلة الوقود":"Fuel canopy";
      await plan.getByRole("searchbox").fill(label);
      await plan.getByRole("button",{name:label,exact:true}).last().click();
      await expect(plan.getByRole("dialog").getByRole("heading",{name:label,exact:true})).toBeVisible();
      await page.keyboard.press("Escape");
    }
  });
}
