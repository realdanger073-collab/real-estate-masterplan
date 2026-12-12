import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("a Doha purchase request can be found, quoted and exported without re-entering customer details", async ({ page, request }) => {
  test.setTimeout(180_000);
  const fixture = "http://127.0.0.1:13912";
  const customer = "عميل قبول الدوحة التجريبي";
  const phone = "0500000017";

  expect((await request.post(fixture + "/__fixture/reset")).ok()).toBeTruthy();
  try {
    expect((await request.post(fixture + "/__fixture/doha-published")).ok()).toBeTruthy();
    await page.goto("/doha#contact");
    const interest = page.locator("#contact form");
    await interest.getByLabel("اسم العميل").fill(customer);
    await interest.getByLabel("رقم الجوال").fill(phone);
    await interest.getByRole("button", { name: "تسجيل رغبة الشراء" }).click();
    await expect(interest.getByRole("button", { name: "تم تسجيل اهتمامك" })).toBeDisabled();

    await page.goto("/admin/login");
    await page.getByLabel("البريد الإلكتروني").fill("admin@example.test");
    await page.getByLabel("كلمة المرور").fill("local-test-password");
    await page.getByRole("button", { name: "دخول", exact: true }).click();
    await page.waitForURL(/\/admin(?:\?|$)/);

    await page.goto("/admin/clients");
    const register = page.locator("section").filter({ has: page.getByRole("heading", { name: "سجل العملاء الموحد" }) });
    await register.getByLabel("بحث السجل").fill(customer);
    await register.getByRole("button", { name: "بحث", exact: true }).click();
    const record = register.getByRole("row").filter({ hasText: customer });
    await expect(record).toContainText("الدوحة هيلز");
    await expect(record).toContainText(phone);
    const quoteLink = record.getByRole("link", { name: "عروض أسعار العميل" });
    await expect(quoteLink).toHaveAttribute("href", /customer=request%3A[a-f0-9-]{36}/i);
    await quoteLink.click({ timeout: 60_000 });

    await expect(page.getByRole("textbox", { name: "اسم العميل" })).toHaveValue(customer);
    await expect(page.getByLabel("رقم جوال العميل")).toHaveValue(phone);
    await page.locator('input[value="preview-53"]').check();
    await page.getByRole("button", { name: "إصدار العرض" }).click();
    await expect(page).toHaveURL(/\/admin\/sales\/[a-f0-9-]{36}$/, { timeout: 60_000 });
    await expect(page.getByText(/السعي \(2.5% من قيمة الأراضي\)/)).toBeVisible();
    await expect(page.getByText(/ضريبة التصرفات العقارية \(5% من قيمة الأراضي\)/)).toBeVisible();
    const downloadButton = page.getByRole("button", { name: "تنزيل PDF" });
    const [download] = await Promise.all([page.waitForEvent("download"), downloadButton.click()]);
    const pdf = await readFile(await download.path());
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");

    const state = await (await request.get(fixture + "/__fixture/state")).json();
    expect(state.customer_requests).toEqual([
      expect.objectContaining({ name: customer, phone, project: "doha-hills" }),
    ]);
    const quote = state.project_content.find((row: { key: string }) => row.key.startsWith("sales-quote:")).value;
    expect(quote).toMatchObject({
      customerRef: "request:" + state.customer_requests[0].id,
      customer,
      phone,
      demo: true,
      rates: { brokerage: 2.5, vat: 0, transfer: 5 },
    });
    expect(quote.total).toBeCloseTo(quote.subtotal + quote.brokerage + quote.transfer, 2);

    const exported = await page.request.get("/admin/clients/export");
    expect(exported.ok()).toBeTruthy();
    expect(exported.headers()["content-type"]).toContain("text/csv");
    expect(await exported.text()).toContain(customer);
  } finally {
    expect((await request.post(fixture + "/__fixture/reset")).ok()).toBeTruthy();
  }
});
