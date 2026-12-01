import { expect, test } from "@playwright/test";

test("Doha is featured and its review geometry stays separate from published inventory", async ({ page, request }) => {
  const fixture = "http://127.0.0.1:3912";
  await request.post(fixture + "/__fixture/reset");
  for (const [key, name, stage, order] of [
    ["doha-hills", "Doha Hills", "upcoming", 100],
    ["next-lot", "Future lot", "upcoming", 2],
    ["old-project", "Past estate", "past", 1],
  ]) await request.post(fixture + "/rest/v1/project_content", { data: { key: "project:" + key, value: {
    name_ar: name, name_en: name, stage, display_order: order, published: true,
  } } });
  await page.goto("/en/projects");
  await expect(page.getByRole("link", { name: /Featured project.*Doha Hills/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "Upcoming projects" }).getByRole("link", { name: /Future lot/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "Past projects" }).getByRole("link", { name: /Past estate/ })).toBeVisible();
  await page.getByRole("link", { name: /Featured project.*Doha Hills/ }).click();
  await expect(page.getByText(/This preview is not a survey/)).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("71 matching plots");
  await page.getByRole("button", { name: "Plot 1 · Block 1", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Preliminary price 3,145,030 SAR")).toBeVisible();
  await page.getByRole("button", { name: "Plot 2 · Block 1", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Combined area and preliminary price/)).toBeVisible();
  await page.getByLabel("Block", { exact: true }).selectOption("4");
  await expect(page.getByRole("status")).toHaveText("8 matching plots");
  await page.getByLabel("Price tier").selectOption("1");
  await expect(page.getByRole("status")).toHaveText("0 matching plots");
  await expect(page.getByText(/660 matching plots/)).toHaveCount(0);
  await page.getByLabel("Block", { exact: true }).selectOption("");
  await page.getByLabel("Price tier").selectOption("");
  await page.getByLabel("Property search").fill("plot 25");
  await expect(page.getByRole("status")).toHaveText("1 matching plots");
  await page.getByLabel("Property search").fill("plot 25 corner");
  await expect(page.getByRole("note")).toContainText("could not be verified");
  await page.getByLabel("Property search").fill("");
  await page.getByLabel("Display mode").selectOption("sale");
  await expect(page.getByText("Not offered or unverified", { exact: true })).toBeVisible();
  if (process.env.AWAED_UI_CAPTURE) await page.locator("#project-plan").screenshot({ path: process.env.AWAED_UI_CAPTURE + "/" + test.info().project.name + "-doha.png" });
  await expect(page.getByRole("link", { name: "Find project listings" })).toHaveAttribute("href", "/en/properties?project=doha-hills");
  await expect(page.locator("#project-plan table tbody tr")).toHaveCount(71);
});
