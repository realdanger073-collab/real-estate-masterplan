import { expect, test } from "@playwright/test";

test("Doha is featured and its review geometry stays separate from published inventory", async ({ page, request }) => {
  const fixture = "http://127.0.0.1:13912";
  await request.post(fixture + "/__fixture/reset");
  await request.post("http://127.0.0.1:13912/__fixture/doha-published");
  for (const [key, name, stage, order] of [
    ["doha-hills", "Doha Hills", "upcoming", 100],
    ["next-lot", "Future lot", "upcoming", 2],
    ["old-project", "Past estate", "past", 1],
  ]) await request.post(fixture + "/rest/v1/project_content", { data: { key: "project:" + key, value: {
    name_ar: name, name_en: name, stage, display_order: order, published: true,
  } } });
  await page.goto("/en/projects");
  await expect(page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Doha Hills", exact: true }) }).getByRole("link", { name: "Project details" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Upcoming projects" }).getByRole("link", { name: /Future lot/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "Past projects" }).getByRole("link", { name: /Past estate/ })).toBeVisible();
  await page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Doha Hills", exact: true }) }).getByRole("link", { name: "Project details" }).click();
  const residentialPlan = page.getByRole("region", { name: "Residential plan" });
  await residentialPlan.getByRole("button", { name: "Schematic plan" }).click();
  await expect(residentialPlan.getByText("Not a certified survey. Colors indicate preliminary pricing tiers.", { exact: true })).toBeVisible();
  await page.getByText("Project location map", { exact: true }).click();
  await expect(page.getByText(/points show the approximate project location/)).toBeVisible();
  await page.route("https://tiles.openfreemap.org/styles/liberty", route => route.fulfill({
    json: { version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf", sources: {}, layers: [] },
  }));
  const satelliteImage = page.waitForResponse(response => response.url().endsWith("/doha-sentinel-2.webp") && response.ok());
  const planImage = page.waitForResponse(response => response.url().endsWith("/doha-plan-overlay.webp") && response.ok());
  await page.getByRole("button", { name: "Show project map" }).click();
  await Promise.all([satelliteImage, planImage]);
  await expect(page.getByRole("region", { name: "Project road map" }).locator("canvas")).toBeVisible();
  await expect(page.getByText("Loading the map…")).toHaveCount(0);
  await expect(page.getByText("Some map resources could not load.")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Satellite", pressed: true })).toBeVisible();
  await expect(page.getByText(/Contains modified Copernicus Sentinel data/)).toBeVisible();
  await page.getByRole("button", { name: "Roads", exact: true }).click();
  await expect(page.getByText(/Contains modified Copernicus Sentinel data/)).toHaveCount(0);
  await page.getByRole("button", { name: "Plan image", exact: true }).click();
  await expect(page.getByRole("button", { name: "Plan image", pressed: false })).toBeVisible();
  await expect(residentialPlan.getByRole("status")).toHaveText("71 matching plots");
  await page.getByRole("button", { name: "Plot 1 · Block 1", exact: true }).focus();
  await page.keyboard.press("Enter");
  const plotDetails = page.getByRole("dialog", { name: "Plot details" });
  await expect(plotDetails).toBeVisible();
  const preliminaryPrice = plotDetails.getByRole("paragraph").filter({
    has: page.getByText("Preliminary price", { exact: true }),
  });
  await expect(preliminaryPrice.getByText("3,145,030 SAR", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Enquire about this plot" }).click();
  await expect(page.locator("textarea[name='message']")).toHaveValue(/I would like to enquire about plot 1 at Doha Hills\./);
  await page.keyboard.press("Escape");
  await expect(plotDetails).toBeHidden();
  await page.getByRole("button", { name: "Plot 2 · Block 1", exact: true }).click();
  await expect(plotDetails.getByText(/Combined area and preliminary price/)).toBeVisible();
  await plotDetails.getByRole("button", { name: "Close plot details" }).click();
  await expect(page.getByLabel("Property search")).toBeHidden();
  await page.getByText("Search and display options", { exact: true }).click();
  await page.getByLabel("Block", { exact: true }).selectOption("4");
  await expect(residentialPlan.getByRole("status")).toHaveText("8 matching plots");
  await page.getByLabel("Price tier").selectOption("1");
  await expect(residentialPlan.getByRole("status")).toHaveText("0 matching plots");
  await expect(page.getByText(/660 matching plots/)).toHaveCount(0);
  await page.getByLabel("Block", { exact: true }).selectOption("");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByLabel("Price tier")).toHaveValue("");
  await page.getByLabel("Property search").fill("plot 25");
  await expect(residentialPlan.getByRole("status")).toHaveText("1 matching plots");
  await page.getByLabel("Property search").fill("plot 25 corner");
  await expect(page.getByRole("note")).toContainText("could not be verified");
  await page.getByLabel("Property search").fill("");
  await page.getByLabel("Display mode").selectOption("sale");
  await expect(page.getByText("Not offered or unverified", { exact: true })).toBeVisible();
  if (process.env.AWAED_UI_CAPTURE) await page.locator("#project-plan").screenshot({ path: process.env.AWAED_UI_CAPTURE + "/" + test.info().project.name + "-doha.png" });
  const projectNav = page.getByRole("navigation", { name: "Project sections", exact: true });
  await expect(projectNav.getByRole("link")).toHaveCount(1);
  await expect(projectNav.getByRole("link", { name: "Purchase interest", exact: true })).toHaveAttribute("href", "#contact");
  await expect(page.locator("#contact form input[name=project]")).toHaveValue("doha-hills");
  await expect(page.getByRole("link", { name: "Find project listings", exact: true })).toHaveCount(0);
  await expect(page.locator("#project-plan table tbody tr")).toHaveCount(71);

  const id = "da722001-0510-4000-8000-000000000001";
  const draft = await request.patch(fixture + "/rest/v1/plots?id=eq." + id, { data: {
    id, project_key: "doha-hills", block_number: "1", plot_number: "1", area_m2: 898.58,
    price: 3145030, status: "available", is_demo: false, is_published: true,
  } });
  expect(draft.ok()).toBeTruthy();
  await page.goto("/admin/login");
  await page.locator("[name=email]").fill("admin@example.test");
  await page.locator("[name=password]").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  await page.goto("/admin?section=plots&id=" + id);
  const form = page.getByRole("region", { name: "تعديل العقار" });
  await form.getByLabel("المساحة بالمتر المربع").fill("899.01");
  await form.getByLabel("السعر بالريال السعودي").fill("3150000");
  await form.locator('select[name="status"]').selectOption("reserved");
  await form.getByRole("button", { name: "حفظ العقار" }).click();
  await expect.poll(async () => {
    const db = await (await request.get(fixture + "/__fixture/state")).json();
    const row = db.plots.find((plot: { id: string }) => plot.id === id);
    return [row?.area_m2, row?.price, row?.is_published, row?.status];
  }).toEqual([899.01, 3150000, true, "reserved"]);
  await page.goto("/doha?plot=1");
  await expect(page.getByRole("dialog").getByText("محجوزة", { exact: true })).toBeVisible();
  await page.goto("/en/projects/doha-hills");
  await expect(page.getByRole("button", {name:"Geographic map",exact:true})).toHaveAttribute("aria-pressed","true");
  await page.getByRole("button", {name:"Schematic plan",exact:true}).click();
  const map = page.getByLabel("Reference residential plot boundaries");
  const initialView = await map.getAttribute("viewBox");
  await page.getByRole("button", {name:"Zoom in",exact:true}).click();
  await expect(map).not.toHaveAttribute("viewBox", initialView!);
  const centeredZoom = await map.getAttribute("viewBox");
  await map.press("ArrowRight");
  await expect(map).not.toHaveAttribute("viewBox", centeredZoom!);
  await page.getByRole("button", {name:"Zoom out",exact:true}).click();
  await expect(map).toHaveAttribute("viewBox", initialView!);
  await map.evaluate(el => { const event = new Event("touchstart", {bubbles:true}); Object.defineProperty(event,"touches",{value:[{clientX:100,clientY:100},{clientX:150,clientY:100}]}); el.dispatchEvent(event); });
  await map.evaluate(el => { const event = new Event("touchmove", {bubbles:true}); Object.defineProperty(event,"touches",{value:[{clientX:50,clientY:100},{clientX:200,clientY:100}]}); el.dispatchEvent(event); });
  await expect(map).not.toHaveAttribute("viewBox", initialView!);
  await map.evaluate(el => { const event = new Event("touchend", {bubbles:true}); Object.defineProperty(event,"touches",{value:[]}); el.dispatchEvent(event); });
  await page.getByRole("button", {name:"Reset view",exact:true}).click();
  await expect(map).toHaveAttribute("viewBox", initialView!);
  await page.goto("/en/projects/doha-hills?plot=1");
  await expect(page.getByText("Recorded area 899.01 m²")).toBeVisible();
  await expect(preliminaryPrice.getByText("3,150,000 SAR", { exact: true })).toBeVisible();
  await page.getByText("Estimate calculator", { exact: true }).click();
  await expect(page.getByText(/Land price:.*3,150,000/)).toBeVisible();
  await plotDetails.getByRole("button", { name: "Close plot details" }).click();
  await page.getByText("Search and display options", { exact: true }).click();
  await page.getByLabel("Property search").fill("plot 1 under 3149999");
  await expect(residentialPlan.getByRole("status").first()).toHaveText("0 matching plots");
});
