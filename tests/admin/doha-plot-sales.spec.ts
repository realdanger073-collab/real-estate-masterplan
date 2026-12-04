import { expect, test } from "@playwright/test";

test("Doha plot 25 retains gated sales WhatsApp without a configured international number", async ({ page, request }) => {
  const fixture = "http://127.0.0.1:13912";
  expect((await request.post(fixture + "/__fixture/reset")).ok()).toBeTruthy();
  expect((await request.post(fixture + "/__fixture/doha-published")).ok()).toBeTruthy();
  for (const profile of [{}, { whatsapp: "0566874411" }]) {
    expect((await request.post(fixture + "/rest/v1/project_content", {
      headers: { authorization: "Bearer mock-admin" },
      data: { key: "site_profile", value: profile },
    })).ok()).toBeTruthy();
    await page.goto("/doha?plot=25");
    const details = page.getByRole("dialog", { name: "تفاصيل القطع", exact: true });
    await expect(details.getByRole("heading", { name: "القطعة 25 · البلوك 7", exact: true })).toBeVisible();
    await expect(details.getByText(/918\.69/).first()).toBeVisible();
    await details.getByRole("button", { name: "واتساب", exact: true }).click();
    const lead = page.getByRole("dialog", { name: "تواصل مباشر مع المبيعات", exact: true });
    await expect(lead).toBeVisible();
    await expect(lead.locator('input[name="name"]')).toHaveAttribute("required", "");
    await expect(lead.locator('input[name="phone"]')).toHaveAttribute("required", "");
    await expect(lead.locator('a[href*="wa.me"]')).toHaveCount(0);
    await lead.getByRole("button", { name: "إغلاق النموذج" }).click();
    await expect(lead).not.toBeVisible();
  }
});
