import { expect, test } from "@playwright/test";

test("admin sign-in displays the approved logo and offers a recovery form", async ({ page }) => {
  await page.goto("/admin/login");
  const logo = page.getByRole("img", { name: "شعار عوايد العقارية" });
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute("src", "/awaed-logo.webp");
  await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("link", { name: "نسيت كلمة المرور؟" }).click();
  await expect(page.getByRole("heading", { name: "استعادة كلمة المرور" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "البريد الإلكتروني" })).toHaveAttribute("required", "");
});

test("a guest without recovery proof is redirected to request a new link", async ({ page }) => {
  await page.goto("/admin/reset-password");
  await expect(page).toHaveURL(/\/admin\/forgot-password\?error=invalid-link$/);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("اطلب رابطًا جديدًا");
});
