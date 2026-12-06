import { expect, test } from "@playwright/test";
import { join } from "node:path";

test("quote PDF is attached to native share for both channels", async ({ page, request }, info) => {
  const fixture = "http://127.0.0.1:13912";
  const image = "https://media.example.test/plot.webp";
  await page.route(image, route => route.fulfill({
    path: "public/awaed-logo.webp",
    headers: { "content-type": "image/webp", "access-control-allow-origin": "*" },
  }));
  await request.post(fixture + "/__fixture/reset");
  await request.post(fixture + "/__fixture/doha-published");
  const id = "12345678-1234-4123-8123-123456789abc";
  await request.post(fixture + "/rest/v1/project_content", {
    headers: { authorization: "Bearer mock-admin" },
    data: { key: "sales-quote:" + id, value: {
      id, customer: "عميل الاختبار", phone: "0500000000", email: "quote@example.test", issued: "2026-12-02",
      expires: "2026-12-09", employee: "QA", items: [
        { id: "da722001-0510-4000-8000-000000000063", project: "doha-hills", plot: "63", block: "8", area: 720, price: 2520000, image },
        { id: "da722001-0510-4000-8000-000000000064", project: "doha-hills", plot: "64", block: "8", area: 500, price: 1700000, image },
      ], subtotal: 4220000, brokerage: 105500, vat: 15825, transfer: 0, total: 4341325,
    } },
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "canShare", { value: () => true });
    Object.defineProperty(navigator, "share", { value: async (data: ShareData) => {
      const file = data.files![0];
      const body = await file.text();
      Object.assign(window, { sharedQuote: {
        name: file.name, type: file.type, size: file.size,
        pdf: body.startsWith("%PDF-"), pages: (body.match(/\/Type \/Page\b/g) ?? []).length,
      } });
    } });
  });
  await page.goto("/admin/login");
  await page.getByLabel("البريد الإلكتروني").fill("admin@example.test");
  await page.getByLabel("كلمة المرور").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await page.waitForURL(/\/admin(?:\?|$)/);
  await page.goto("/admin/sales/" + id);
  await expect(page.getByRole("link", { name: "رابط القطعة" }).locator("svg")).toHaveCount(2);
  const photo = page.getByRole("img", { name: "صورة القطعة 63" });
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const download = page.getByRole("button", { name: "تنزيل PDF" });
  await expect(download).toBeEnabled({ timeout: 45000 });
  for (const name of ["مشاركة عرض السعر عبر واتساب", "إرسال عبر البريد الإلكتروني"]) {
    await page.getByRole("button", { name }).click();
    await expect.poll(() => page.evaluate(() => Reflect.get(window, "sharedQuote"))).toMatchObject({
      name: "Awaed-Quotation.pdf", type: "application/pdf", pdf: true, pages: 1,
    });
    const size = await page.evaluate(() => Reflect.get(window, "sharedQuote").size);
    expect(size).toBeLessThan(5_000_000);
    await page.evaluate(() => Reflect.deleteProperty(window, "sharedQuote"));
  }
  if (process.env.AWAED_QUOTE_PDF_DIR) {
    const [file] = await Promise.all([page.waitForEvent("download"), download.click()]);
    await file.saveAs(join(process.env.AWAED_QUOTE_PDF_DIR, info.project.name + "-quotation.pdf"));
  }
});
