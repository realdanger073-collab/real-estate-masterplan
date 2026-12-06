import { expect, test } from "@playwright/test";

test("an admin can share and revoke a private visitor invitation", async ({ page, browser, request }) => {
  await request.post("http://127.0.0.1:13912/__fixture/reset");
  await page.goto("/admin/guest-invitations");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("البريد الإلكتروني").fill("admin@example.test");
  await page.getByLabel("كلمة المرور").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await page.waitForURL(/\/admin(?:\?|$)/);
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  const menu = page.getByRole("button", { name: "فتح القائمة" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("link", { name: "دعوات العملاء والزوار" }).click();
  await page.getByLabel("اسم المدعو").fill("زائر الاختبار");
  await page.getByLabel("نص الدعوة").fill("ندعوك لزيارة الدوحة هيلز.");
  await page.getByRole("button", { name: "إنشاء الدعوة" }).click();
  const link = page.getByLabel("رابط الدعوة");
  await expect(link).toBeVisible();
  const invitation = await link.inputValue();
  const whatsapp = await page.getByRole("link", { name: "مشاركة عبر واتساب" }).getAttribute("href");
  expect(new URL(whatsapp!).searchParams.get("text")).toContain(invitation);

  const guest = await browser.newPage();
  try {
    await guest.goto(invitation);
    await expect(guest.getByRole("heading", { name: "زائر الاختبار" })).toBeVisible();
    await expect(guest.getByText("ندعوك لزيارة الدوحة هيلز.")).toBeVisible();
    await page.getByRole("button", { name: "إلغاء الدعوة" }).click();
    await expect(page.getByText("أُلغيت الدعوة.")).toBeVisible();
    await guest.reload();
    await expect(guest.getByRole("main").getByRole("alert")).toContainText("رابط الدعوة غير صالح");
  } finally {
    await guest.close();
  }
});
