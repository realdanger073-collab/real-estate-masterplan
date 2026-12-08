import { expect, test } from "@playwright/test";

test("admin can enroll, retry an invalid code and complete a later TOTP challenge", async ({ page, request }) => {
  await request.post("http://127.0.0.1:13912/__fixture/reset");
  const enforcement = process.env.AWAED_REQUIRE_ADMIN_MFA === "1";
  async function signIn() {
    await page.goto("/admin/login");
    await page.getByLabel("البريد الإلكتروني").fill("mfa-admin@example.test");
    await page.getByLabel("كلمة المرور").fill("local-test-password");
    await page.getByRole("button", { name: "دخول", exact: true }).click();
    await expect(page).toHaveURL(enforcement ? /\/admin\/mfa$/ : /\/admin$/);
  }

  await page.goto("/admin/mfa");
  await expect(page).toHaveURL(/\/admin\/login/);
  await signIn();
  if (enforcement) {
    await page.goto("/admin/sales");
    await expect(page).toHaveURL(/\/admin\/mfa$/);
    const denied = await page.request.get("/admin/clients/export", { maxRedirects: 0 });
    expect(denied.status()).toBe(307);
    expect(denied.headers().location).toContain("/admin/mfa");
  } else {
    await page.getByRole("link", { name: "التحقق بخطوتين" }).click();
  }
  await page.getByRole("button", { name: "إعداد تطبيق المصادقة" }).click();
  await expect(page.getByRole("img", { name: "رمز إضافة الحساب في تطبيق المصادقة" })).toBeVisible();
  const code = page.getByLabel("رمز التحقق");
  const verify = page.getByRole("button", { name: "تحقّق", exact: true });
  await code.fill("000000");
  const [rejected] = await Promise.all([
    page.waitForResponse((response) =>
      new URL(response.url()).pathname === "/admin/mfa" && response.request().method() === "POST"),
    verify.click(),
  ]);
  expect(rejected.status()).toBe(303);
  await expect(page).toHaveURL(/\/admin\/mfa\?error=invalid-code$/);
  await page.reload();
  await expect(code).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("alert").filter({ hasText: "تعذر التحقق من الرمز" })).toBeVisible();
  await code.fill("١٢٣٤٥٦");
  await verify.click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/mfa");
  await expect(page.getByRole("status")).toContainText("تم التحقق من هذه الجلسة");
  await page.getByRole("button", { name: "تسجيل الخروج" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);

  await signIn();
  if (!enforcement) await page.getByRole("link", { name: "التحقق بخطوتين" }).click();
  await code.fill("123456");
  await verify.click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/sales");
  await expect(page).toHaveURL(/\/admin\/sales$/);
});
