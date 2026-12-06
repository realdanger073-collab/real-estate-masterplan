import { expect, test } from "@playwright/test";

test("administrators can invite a sales employee and manage activation", async ({ page, request }) => {
  const fixture = "http://127.0.0.1:13912";
  await request.post(fixture + "/__fixture/reset");
  await page.goto("/admin/invitations");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("البريد الإلكتروني").fill("admin@example.test");
  await page.getByLabel("كلمة المرور").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await page.waitForURL(/\/admin(?:\?|$)/);
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();

  const menu = page.getByRole("button", { name: "فتح القائمة" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("link", { name: "دعوات الموظفين" }).click();
  await expect(page).toHaveURL(/\/admin\/invitations$/);
  await page.getByLabel("اسم الموظف").fill("موظف الاختبار");
  await page.getByLabel("البريد الإلكتروني").fill("sales@example.test");
  await page.getByRole("button", { name: "إرسال الدعوة" }).click();
  await expect(page.getByText("معطّل", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "تفعيل الحساب", exact: true }).click();
  await expect(page.getByText("مفعّل", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "تعطيل الحساب" }).click();
  await expect(page.getByText("معطّل", { exact: true })).toBeVisible();

  await page.goto("/admin/invitations/accept#token_hash=valid-fixture-invitation-token-hash");
  await expect(page).toHaveURL(/\/admin\/invitations\/accept$/);
  await page.getByLabel("كلمة المرور الجديدة").fill("test-employee-password");
  await page.getByLabel("تأكيد كلمة المرور").fill("test-employee-password");
  await page.getByRole("button", { name: "حفظ كلمة المرور" }).click();
  await expect(page).toHaveURL(/\/admin\/login\?updated=1$/);
});
