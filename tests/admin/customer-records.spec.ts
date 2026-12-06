import { expect, test } from "@playwright/test";

test("customer and resale records are internal, and resale keeps the original plot sold", async ({ page, request }) => {
  const fixture = "http://127.0.0.1:13912";
  await request.post(fixture + "/__fixture/reset");
  const soldPlot = await request.post(fixture + "/rest/v1/plots", { data: {
    project_key: "doha-hills", plot_number: "999", block_number: "QA", area_m2: 600,
    status: "sold", price: 1000000, is_published: true, is_demo: false,
  } });
  expect(soldPlot.ok()).toBeTruthy();
  await page.goto("/admin/clients");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("البريد الإلكتروني").fill("admin@example.test");
  await page.getByLabel("كلمة المرور").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await page.waitForURL(/\/admin(?:\?|$)/);

  await page.goto("/admin/clients");
  await page.getByText("إضافة عميل", { exact: true }).click();
  await page.getByLabel("اسم العميل").fill("عميل مميز للاختبار");
  await page.getByLabel("الجوال").fill("0500000000");
  await page.getByLabel("الميزانية").fill("1500000");
  await page.getByLabel("المساحة المطلوبة").fill("500");
  await page.getByLabel("عميل مميز", { exact: true }).check();
  await page.getByLabel("إضافة تواصل إلى السجل").fill("استفسر عن أرض شمال جدة.");
  await page.getByRole("button", { name: "حفظ العميل" }).click();
  await expect(page.getByText("تم حفظ العميل.")).toBeVisible();

  await page.goto("/admin/resale");
  await page.getByText("إضافة طلب إعادة بيع", { exact: true }).click();
  await page.getByLabel("اسم المالك").fill("مالك الاختبار");
  await page.getByLabel("الجوال").fill("0500000001");
  await page.getByLabel("القطعة المباعة").selectOption({ label: "doha-hills · 999 / QA" });
  await page.getByLabel("السعر المطلوب").fill("1200000");
  await page.locator("details").getByLabel("حالة الطلب").selectOption("approved");
  await page.getByRole("button", { name: "حفظ طلب إعادة البيع" }).click();
  await expect(page.getByText("تم حفظ الطلب.")).toBeVisible();
  await page.getByText("مالك الاختبار · قطعة 999", { exact: false }).click();
  await expect(page.getByText("عميل مميز للاختبار", { exact: false })).toBeVisible();
  const state = await (await request.get(fixture + "/__fixture/state")).json();
  expect(state.plots.find((plot: { plot_number: string }) => plot.plot_number === "999").status).toBe("sold");
  const publicRows = await (await request.get(fixture + "/rest/v1/project_content")).json();
  expect(publicRows).toEqual([]);
});

test("customer registers and quotes find literal search text beyond the first page", async ({ page, request }) => {
  const fixture = "http://127.0.0.1:13912";
  await request.post(fixture + "/__fixture/reset");
  const seeded = await request.post(fixture + "/__fixture/crm-search");
  expect(seeded.ok()).toBeTruthy();
  const { name, quoteId } = await seeded.json();
  await page.goto("/admin/login");
  await page.getByLabel("البريد الإلكتروني").fill("admin@example.test");
  await page.getByLabel("كلمة المرور").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await page.waitForURL(/\/admin(?:\?|$)/);

  const registerPage = page.getByRole("navigation", { name: "صفحات سجل العملاء" });
  const manualPage = page.getByRole("navigation", { name: "صفحات العملاء اليدويين" });
  await page.goto("/admin/clients?registerSource=manual&registerPage=10&page=11");
  await expect(manualPage).toContainText("صفحة 11 · 205 سجل");
  await expect(page.getByRole("cell", { name, exact: true })).toHaveCount(0);
  await registerPage.getByRole("link", { name: "التالي" }).click();
  await expect(registerPage).toContainText("صفحة 11 · 205 سجل");
  await expect(page.getByRole("cell", { name, exact: true })).toBeVisible();

  const filters = new URLSearchParams({ registerSource: "manual", registerQ: name, q: name });
  await page.goto("/admin/clients?" + filters);
  await expect(registerPage).toContainText("صفحة 1 · 1 سجل");
  await expect(manualPage).toContainText("صفحة 1 · 1 سجل");
  await expect(page.getByRole("cell", { name, exact: true })).toBeVisible();

  const quotePage = page.getByRole("navigation", { name: "صفحات العروض" });
  await page.goto("/admin/sales?page=6");
  await expect(quotePage).toContainText("صفحة 6 · 105 عرض");
  await expect(page.locator('a[href^="/admin/sales/"]')).toHaveCount(5);
  await page.getByRole("textbox", { name: "بحث العروض" }).fill(name);
  await page.getByRole("button", { name: "بحث", exact: true }).click();
  await expect(quotePage).toContainText("صفحة 1 · 1 عرض");
  const quoteLinks = page.locator('a[href^="/admin/sales/"]');
  await expect(quoteLinks).toHaveCount(1);
  await expect(quoteLinks).toHaveAttribute("href", "/admin/sales/" + quoteId);
});
