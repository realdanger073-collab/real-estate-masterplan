import { expect, test } from "@playwright/test";

const projects = [
  { route: "/riwa1", language: "ar", search: "c1", feature: "المركز التجاري C1" },
  { route: "/en/riwa2", language: "en", search: "central", feature: "Central corridor mosque" },
  { route: "/ar/stations/al-bashayer", language: "ar", search: "مغسلة", feature: "مغسلة سيارات", detail: "١٢ × ٨ م" },
  { route: "/en/stations/dhahban", language: "en", search: "canopy", feature: "Fuel canopy" },
] as const;

for (const project of projects) {
  test(`reference plan for ${project.route} supports selection, zoom and full screen`, async ({ page, request }) => {
    await request.post("http://127.0.0.1:13912/__fixture/reset");
    expect((await request.post("http://127.0.0.1:13912/rest/v1/project_content", {data: {key:"project:al-bashayer",value:{name_ar:"محطة أرامكو – البشاير",name_en:"Aramco Station – Al Bashayer",published:true,portfolio_visible:true,masterplan_visible:true}}})).ok()).toBeTruthy();
    const ar = project.language === "ar";
    await page.goto(project.route);
    const plan = page.getByRole("region", { name: ar ? "المخطط التفاعلي" : "Interactive plan" });
    const svg = plan.locator("svg[aria-label]");
    const geographic = project.route.endsWith("/dhahban");
    await expect(plan).toBeVisible();
    await expect(plan.getByRole("button", { name: ar ? "ملء الشاشة" : "Full screen", exact: true }))
      .toHaveAttribute("aria-pressed", "false");
    if (project.route.endsWith("/al-bashayer")) {
      await expect(plan.getByRole("button", { name: "القمر الصناعي" })).toHaveCount(0);
    }
    if (geographic) {
      await expect(plan.locator("canvas")).toBeVisible({ timeout: 30000 });
      await plan.getByRole("button", { name: "Zoom in", exact: true }).click();
      await plan.getByRole("button", { name: "Satellite", exact: true }).click();
      await expect(plan.locator("[data-plan-mode]")).toHaveAttribute("data-plan-mode", "satellite");
    } else {
      const initial = await svg.getAttribute("viewBox");
      await plan.getByRole("button", { name: ar ? "تكبير" : "Zoom in", exact: true }).click();
      await expect(svg).not.toHaveAttribute("viewBox", initial!);
    }

    await plan.getByRole("searchbox").fill(project.search);
    const feature = plan.getByRole("button", { name: project.feature, exact: true });
    await expect(feature).toHaveCount(geographic ? 1 : 2);
    await feature.last().click();
    const dialog = plan.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: project.feature, exact: true })).toBeVisible();
    if ("detail" in project) await expect(dialog.getByText(project.detail)).toBeVisible();
    await dialog.getByRole("button", { name: ar ? "إغلاق" : "Close" }).click();
    await expect(dialog).toBeHidden();

    const fullScreen = plan.getByRole("button", { name: ar ? "ملء الشاشة" : "Full screen", exact: true });
    await fullScreen.click();
    const exit = plan.getByRole("button", { name: ar ? "إنهاء ملء الشاشة" : "Exit full screen" });
    await expect(exit).toHaveAttribute("aria-pressed", "true");
    await exit.click();

    await expect(plan.getByRole("button", { name: ar ? "اللوحة الأصلية" : "Source sheet" })).toHaveCount(0);
    await expect(plan.getByRole("searchbox")).toBeVisible();
    await expect(feature.last()).toHaveAttribute("aria-pressed", "true");
    if (geographic) {
      await plan.getByRole("button", { name: "Engineering plan", exact: true }).click();
      await expect(plan.locator("[data-plan-mode]")).toHaveAttribute("data-plan-mode", "engineering");
      await expect(feature.last()).toHaveAttribute("aria-pressed", "true");
      await expect(plan.getByRole("searchbox")).toHaveValue(project.search);
    }
  });
}
