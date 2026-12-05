import { expect, test } from "@playwright/test";

test("admin can create and unpublish a project without exposing the catalog draft", async ({ page, request }) => {
  await request.post("http://127.0.0.1:13912/__fixture/reset");
  await page.goto("/admin/login");
  await page.locator("[name=email]").fill("admin@example.test");
  await page.locator("[name=password]").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  await page.goto("/admin?section=projects");
  await page.getByText("إضافة مشروع", { exact: true }).click();
  await page.getByLabel("معرّف المشروع").fill("fixture-project");
  await page.getByLabel("اسم المشروع بالعربية").fill("مشروع اختبار معزول");
  await page.getByLabel("اسم المشروع بالإنجليزية").fill("Isolated test project");
  await page.getByRole("checkbox", { name: /نشر المشروع/ }).check();
  await page.getByRole("button", { name: "حفظ المشروع", exact: true }).click();
  await expect(page.getByText("مشروع اختبار معزول · منشور")).toBeVisible();
  await page.goto("/en/projects/fixture-project");
  await expect(page.getByRole("heading", { level: 1, name: "Isolated test project", exact: true })).toBeVisible();
  await expect(page.locator("#contact").getByRole("heading", { name: "Register purchase interest in Isolated test project", exact: true })).toBeVisible();
  await page.goto("/admin?section=projects");
  await page.getByText("مشروع اختبار معزول · منشور").click();
  await page.getByRole("checkbox", { name: /نشر المشروع/ }).uncheck();
  await page.getByRole("button", { name: "حفظ المشروع", exact: true }).click();
  await expect(page.getByText("مشروع اختبار معزول · مخفي")).toBeVisible();
  await page.goto("/en/projects");
  await expect(page.getByRole("link", { name: "Isolated test project" })).toHaveCount(0);
});
