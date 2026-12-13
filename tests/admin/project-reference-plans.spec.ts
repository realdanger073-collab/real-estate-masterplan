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
    if (project.route.includes("riwa")) await page.getByRole("button", { name: project.language === "ar" ? "البروشور المرجعي" : "Reference brochure", exact: true }).click();
    const plan = page.getByRole("region", { name: ar ? "المخطط التفاعلي" : "Interactive plan" });
    const svg = plan.locator("svg[aria-label]");
    await expect(plan).toBeVisible();
    await expect(plan.getByRole("button", { name: ar ? "ملء الشاشة" : "Full screen", exact: true }))
      .toHaveAttribute("aria-pressed", "false");
    if (project.route.endsWith("/al-bashayer")) {
      await expect(plan.getByRole("button", { name: "القمر الصناعي" })).toHaveCount(0);
    }
    if (project.route.endsWith("/dhahban")) {
      await expect(plan.getByTestId("unified-plan-map")).toHaveAttribute("data-map-ready","true",{timeout:30000});
      await plan.getByRole("button", { name: ar ? "تكبير" : "Zoom in", exact: true }).click();
    } else {
      await expect(plan.locator("canvas")).toHaveCount(0);
      const initial = await svg.getAttribute("viewBox");
      await plan.getByRole("button", { name: ar ? "تكبير" : "Zoom in", exact: true }).click();
      await expect(svg).not.toHaveAttribute("viewBox", initial!);
    }

    const filters = plan.locator("details").filter({ has: page.locator("summary").filter({ hasText: ar ? "البحث والتصفية" : "Search and filters" }) });
    await expect(filters).not.toHaveAttribute("open", "");
    await filters.locator("summary").click();
    await expect(filters).toHaveAttribute("open", "");
    await plan.getByRole("searchbox").fill(project.search);
    const feature = plan.getByRole("button", { name: project.feature, exact: true });
    await expect(feature).toHaveCount(project.route.endsWith("/dhahban")?1:2);
    await feature.last().click();
    const dialog = plan.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: project.feature, exact: true })).toBeVisible();
    if ("detail" in project) { await dialog.getByText(ar ? "تفاصيل إضافية" : "Additional details",{exact:true}).click(); await expect(dialog.getByText(project.detail)).toBeVisible(); }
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

  });
}
