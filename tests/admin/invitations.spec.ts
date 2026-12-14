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


test("default invitation session allows the invited staff member to set a password",async({page,request,context})=>{
 const fixture="http://127.0.0.1:13912";
 await request.post(fixture+"/__fixture/reset");
 await context.route("**/*",route=>new URL(route.request().url()).hostname==="127.0.0.1"?route.continue():route.abort());
 try{
  await request.post(fixture+"/__fixture/sales-workspace");
  await page.goto("/admin/invitations/accept#access_token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjQxMDI0NDQ4MDB9.Zml4dHVyZQ&refresh_token=fixture-refresh-token&type=invite");
  await expect(page).toHaveURL(/\/admin\/invitations\/accept$/);
  await page.locator("input[name=password]").fill("test-employee-password");
  await page.locator("input[name=confirmation]").fill("test-employee-password");
  await page.locator("form button[type=submit]").click();
  await expect(page).toHaveURL(/\/admin\/login\?updated=1$/);
  const state=await (await request.get(fixture+"/__fixture/state")).json();
  expect(state.passwordUpdated).toBe(true);
  await page.goto("/admin/invitations/accept#access_token=invalid&refresh_token=invalid&type=invite");
  await expect(page.locator("input[name=password]")).toHaveCount(0);
 }finally{await request.post(fixture+"/__fixture/reset");}
});
