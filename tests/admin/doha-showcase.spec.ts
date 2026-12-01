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
  await expect(page.getByText(/Approximate screenshot-derived sketch, not surveyed boundaries/)).toBeVisible();
  await expect(page.getByText(/Colors indicate preliminary pricing tiers, not sale status/)).toBeVisible();
  await page.getByText("Engineering files for review only — not matched to plan 722", { exact: true }).click();
  await expect(page.getByText(/Survey-unverified preview/)).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "matching plots" })).toHaveText("660 matching plots");
  await page.getByRole("button", { name: /^القطعة .* بلك / }).first().focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/No matching published listing/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Find project listings" })).toHaveAttribute("href", "/en/properties?project=doha-hills");
  await expect(page.locator("#project-plan table tbody tr")).toHaveCount(71);
});
