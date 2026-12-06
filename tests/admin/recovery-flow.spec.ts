import { expect, test } from "@playwright/test";

test("password recovery exchanges the local email link and consumes its proof", async ({ page, request }) => {
  const fixture = "http://127.0.0.1:13912";
  await request.post(fixture + "/__fixture/reset");
  await page.goto("/admin/forgot-password");
  await page.getByLabel("البريد الإلكتروني").fill("admin@example.test");
  await page.locator("form button[type=submit]").click();
  await expect(page).toHaveURL(/sent=1$/);
  const read = async () => (await request.get(fixture + "/__fixture/state")).json();
  const { recovery } = await read();
  expect(recovery).toMatchObject({ email: "admin@example.test", redirectTo: "http://127.0.0.1:13100/admin/auth/recovery" });
  expect(recovery.challenge).toBeTruthy();

  await page.goto("/admin/auth/recovery?code=local-recovery-code");
  await expect(page).toHaveURL(/\/admin\/reset-password$/);
  await page.getByLabel("كلمة المرور الجديدة").fill("synthetic-password-456");
  await page.getByLabel("تأكيد كلمة المرور").fill("synthetic-password-456");
  await page.getByRole("button", { name: "حفظ كلمة المرور" }).click();
  await expect(page).toHaveURL(/updated=1$/);
  expect((await read()).passwordUpdated).toBe(true);
  await page.goto("/admin/reset-password");
  await expect(page).toHaveURL(/error=invalid-link$/);
});
