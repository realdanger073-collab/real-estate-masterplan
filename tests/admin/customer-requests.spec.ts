import { expect, test } from "@playwright/test";

test("purchase and partnership requests stay private and retain project context", async ({ page, request }) => {
  const fixture = "http://127.0.0.1:13912";
  await request.post(fixture + "/__fixture/reset");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/riwa2");
  await page.getByLabel("اسم العميل").fill("عميل الاختبار");
  await page.getByLabel("رقم الجوال").fill("0500000000");
  const submitInterest = page.getByRole("button", { name: "تسجيل رغبة الشراء" });
  await request.post(fixture + "/__fixture/fail?table=customer_requests");
  try {
    await submitInterest.click();
    await expect(page.locator("#interest form").getByRole("button",{name:"تعذر التسجيل — أعد المحاولة"})).toBeVisible();
  } finally {
    await request.post(fixture + "/__fixture/fail");
  }
  await page.getByLabel("اسم العميل").fill("عميل الاختبار");
  await page.getByLabel("رقم الجوال").fill("0500000000");
  await page.locator("#interest form").getByRole("button",{name:"تعذر التسجيل — أعد المحاولة"}).click();
  await expect(page.locator("#interest form").getByRole("button",{name:"تم تسجيل طلبك بنجاح"})).toBeDisabled();
  await expect(page.locator("#interest form").getByRole("link",{name:"متابعة إلى واتساب"})).toBeVisible();

  await page.goto("/ar#partnerships");
  const partnership = page.locator("#partnerships");
  await partnership.getByLabel("اسم المالك").fill("مالك الاختبار");
  await partnership.getByLabel("رقم الجوال").fill("0500000001");
  await partnership.getByLabel("موقع الأرض").fill("موقع تجريبي");
  await partnership.getByLabel("مساحة الأرض").fill("5500");
  await partnership.getByRole("button", { name: "إرسال طلب الشراكة" }).click();
  await expect(partnership.getByRole("button",{name:"تم تسجيل طلبك بنجاح"})).toBeDisabled();
  expect((await request.get(fixture + "/rest/v1/customer_requests")).status()).toBe(403);

  await page.goto("/admin/purchase-interest");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("البريد الإلكتروني").fill("admin@example.test");
  await page.getByLabel("كلمة المرور").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await page.waitForURL(/\/admin(?:\?|$)/);
  await page.getByRole("link", { name: /فتح رغبة شراء جديدة/ }).click();
  await expect(page).toHaveURL(/purchase-interest\?id=/);
  await expect(page.getByRole("heading", { name: "عميل الاختبار" })).toBeVisible();
  await page.goto("/admin/partnerships");
  await page.getByLabel("الحالة").selectOption("contacted");
  await page.getByRole("button", { name: "حفظ الحالة" }).click();
  await expect.poll(async () => (await (await request.get(fixture + "/__fixture/state")).json()).customer_requests[1].status).toBe("contacted");
});
