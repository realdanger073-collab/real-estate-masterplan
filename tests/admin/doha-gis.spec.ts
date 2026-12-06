import { expect, test } from "@playwright/test";

test("GIS plot selection, recorded areas and background switching share a single map", async ({ page, request }, info) => {
  const fixture = "http://127.0.0.1:13912";
  expect((await request.post(fixture + "/__fixture/reset")).ok()).toBeTruthy();
  expect((await request.post(fixture + "/__fixture/doha-published")).ok()).toBeTruthy();
  const ar=info.project.name.includes("mobile");
  await page.route("https://tiles.openfreemap.org/styles/liberty", route => route.fulfill({
    json: { version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf", sources: {}, layers: [] },
  }));
  await page.goto(ar ? "/doha" : "/en/projects/doha-hills");
  const plan=page.getByRole("region",{name:ar?"المخطط السكني":"Residential plan"});
  await plan.scrollIntoViewIfNeeded();
  const canvas = plan.locator("canvas");
  await expect(canvas).toHaveCount(1, { timeout: 30000 });
  await expect(plan.getByText(ar ? "إسناد الشوارع والأبعاد تقريبي." : "Road and dimension alignment is approximate.", { exact: true })).toBeVisible();
  await plan.getByText(ar ? "القطع المطابقة للبحث" : "Matching plots", { exact: true }).click();
  const choices = plan.getByRole("button", { name: ar ? /القطعة [0-9]+ · البلوك/ : /Plot [0-9]+ · Block/ });
  await expect(choices).toHaveCount(71);
  const first = choices.first();
  await first.focus();
  await page.keyboard.press("Enter");
  const dialog=page.getByRole("dialog",{name:ar?"تفاصيل القطع":"Plot details"});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(ar?/المساحة المدونة/:/Recorded area/)).toBeVisible();
  await expect(dialog.getByText(ar?/السعر المبدئي/:/Preliminary price/)).toBeVisible();
  await dialog.getByRole("button",{name:ar?"إغلاق تفاصيل القطع":"Close plot details"}).click();
  await expect(dialog).toBeHidden();
  await plan.getByRole("button", { name: ar ? "القمر الصناعي" : "Satellite", exact: true }).click();
  await expect(plan.locator("[data-plan-mode]")).toHaveAttribute("data-plan-mode", "satellite");
  await plan.getByRole("button", { name: ar ? "المخطط الهندسي" : "Engineering plan", exact: true }).click();
  await expect(canvas).toHaveCount(1);
});
