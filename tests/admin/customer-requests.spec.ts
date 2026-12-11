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
  await expect(page.locator("#interest form").getByRole("button",{name:"تم تسجيل اهتمامك"})).toBeDisabled();
  await expect(page.locator("#interest form").getByRole("link",{name:"متابعة إلى واتساب"})).toBeVisible();

  await page.goto("/ar/services#partnerships");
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
  const ownerId = "f523ee4f-5c9c-4e25-8829-a497cc13a139";
  await request.post(fixture + "/rest/v1/sales_members", { data: {
    user_id: ownerId, name: "موظف الاختبار", email: "sales@example.test", active: true,
  } });
  await page.goto("/admin/partnerships");
  await page.getByRole("combobox", { name: "الحالة", exact: true }).selectOption("contacted");
  await page.getByLabel("الموظف المسؤول").selectOption(ownerId);
  await page.getByLabel("ملاحظات المتابعة").fill("موعد متابعة تجريبي");
  await page.getByRole("button", { name: "حفظ الحالة" }).click();
  await expect.poll(async () => (await (await request.get(fixture + "/__fixture/state")).json()).customer_requests[1])
    .toMatchObject({ status: "contacted", assigned_to: ownerId, internal_notes: "موعد متابعة تجريبي", read_at: expect.any(String) });
  await page.reload();
  await expect(page.getByLabel("الموظف المسؤول")).toHaveValue(ownerId);
  await expect(page.getByLabel("ملاحظات المتابعة")).toHaveValue("موعد متابعة تجريبي");
  await page.getByLabel("بحث الطلبات").fill("مالك الاختبار");
  await page.getByRole("button", { name: "تصفية" }).click();
  await expect(page.getByRole("heading", { name: "مالك الاختبار" })).toBeVisible();
  await page.getByLabel("غير المقروء فقط").check();
  await page.getByRole("button", { name: "تصفية" }).click();
  await expect(page.getByText("لا توجد طلبات.")).toBeVisible();
});
