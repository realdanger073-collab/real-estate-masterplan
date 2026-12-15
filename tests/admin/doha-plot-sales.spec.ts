import { expect, test } from "@playwright/test";

test("Doha plot 25 opens the primary sales WhatsApp directly regardless of profile contact", async ({ page, request }) => {
  const fixture = "http://127.0.0.1:13912";
  expect((await request.post(fixture + "/__fixture/reset")).ok()).toBeTruthy();
  expect((await request.post(fixture + "/__fixture/doha-published")).ok()).toBeTruthy();
  await page.route("https://wa.me/**", route => route.fulfill({ body: "Isolated WhatsApp destination" }));
  for (const profile of [{}, { whatsapp: "0557511167" }]) {
    expect((await request.post(fixture + "/rest/v1/project_content", {
      headers: { authorization: "Bearer mock-admin" },
      data: { key: "site_profile", value: profile },
    })).ok()).toBeTruthy();
    await page.goto("/doha?plot=25");
    const details = page.getByRole("dialog", { name: "تفاصيل القطع", exact: true });
    await expect(details.getByRole("heading", { name: "القطعة 25 · البلوك 7", exact: true })).toBeVisible();
    await expect(details.getByText(/918\.69/).first()).toBeVisible();
    await expect(details.getByText("٤ أدوار وملحق", { exact: true }).first()).toBeVisible();
    const contact = details.getByRole("link", { name: "واتساب", exact: true });
    await expect(contact).toBeVisible();
    const href = new URL((await contact.getAttribute("href"))!);
    expect(href.origin + href.pathname).toBe("https://wa.me/966566874411");
    expect(href.searchParams.get("text")).toBe("السلام عليكم، أرغب بالاستفسار عن القطعة رقم 25 في مخطط الدوحة هيلز.");
    const before = await (await request.get(fixture + "/__fixture/state")).json();
    await contact.click();
    await expect(page).toHaveURL(/https:\/\/wa\.me\/966566874411/);
    const db = await (await request.get(fixture + "/__fixture/state")).json();
    expect(db.inquiries).toEqual(before.inquiries);
  }
});

test("published property pages retain the sales lead gate in both languages", async ({ page, request }) => {
  const fixture = "http://127.0.0.1:13912";
  const id = "da722001-0510-4000-8000-000000000025";
  expect((await request.post(fixture + "/__fixture/reset")).ok()).toBeTruthy();
  expect((await request.post(fixture + "/__fixture/doha-published")).ok()).toBeTruthy();
  for (const locale of ["ar", "en"] as const) {
    const ar = locale === "ar";
    await page.goto(`/${locale}/properties/${id}`);
    await page.locator("main").getByRole("button", { name: ar ? "تواصل مع المبيعات" : "Contact sales", exact: true }).click();
    const lead = page.getByRole("dialog", { name: ar ? "تواصل مباشر مع المبيعات" : "Contact sales directly", exact: true });
    await expect(lead).toBeVisible();
    await expect(lead.locator('input[name="plot_id"]')).toHaveValue(id);
    await expect(lead.locator('input[name="name"]')).toHaveAttribute("required", "");
    await expect(lead.locator('input[name="phone"]')).toHaveAttribute("required", "");
    await expect(lead.locator('a[href*="wa.me"]')).toHaveCount(0);
    await lead.getByRole("button", { name: ar ? "إغلاق النموذج" : "Close form" }).click();
    await expect(lead).not.toBeVisible();
  }
});
