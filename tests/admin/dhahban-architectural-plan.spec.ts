import {expect,test} from "@playwright/test";

for (const locale of ["ar","en"] as const) {
  test(`Dhahban architectural plan is selectable on both routes (${locale})`, async ({page,request}) => {
    await page.route("https://tiles.openfreemap.org/fonts/**", route => route.fulfill({ body: "" }));
    await request.post("http://127.0.0.1:13912/__fixture/reset");
    for (const route of [`/${locale}/stations/dhahban`, `/${locale}/masterplan?project=dhahban`]) {
      await page.goto(route);
      const plan = page.getByRole("region", {name:locale==="ar"?"المخطط التفاعلي":"Interactive plan",exact:true});
      await expect(plan).toBeVisible();
      await expect(plan.getByTestId("unified-plan-map")).toHaveAttribute("data-polygon-count","21");
      await expect(plan.getByTestId("unified-plan-map")).toHaveAttribute("data-map-ready","true",{timeout:30000});
      const label=locale==="ar"?"مظلة الوقود":"Fuel canopy";
      await expect(plan.getByRole("searchbox")).toBeHidden();
      await plan.locator("summary").filter({hasText:locale==="ar"?"البحث والتصفية":"Search and filters"}).click();
      await plan.getByRole("searchbox").fill(label);
      await plan.getByRole("button",{name:label,exact:true}).last().click();
      await expect(plan.getByRole("dialog").getByRole("heading",{name:label,exact:true})).toBeVisible();
      await page.keyboard.press("Escape");
    }
  });
}
