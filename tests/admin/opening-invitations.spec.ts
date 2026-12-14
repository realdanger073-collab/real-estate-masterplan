import { expect, test } from "@playwright/test";

test("cancelled public opening redirects while admin can share a personalized one-page invitation PDF", async ({ page, request }) => {
  await request.post("http://127.0.0.1:13912/__fixture/reset");
  const savedProfile = await request.post("http://127.0.0.1:13912/rest/v1/project_content", {
    headers: { authorization: "Bearer mock-admin" },
    data: { key: "site_profile", value: { opening_time: "17:45", opening_location_url: "https://example.test/opening" } },
  });
  expect(savedProfile.ok()).toBeTruthy();
  // The opening campaign was cancelled; legacy URLs must lead to the project,
  // even when old event settings remain stored for the admin invitation editor.
  for (const [legacy, destination] of [
    ["/doha/opening", "/doha"],
    ["/doha/opening?lang=en", "/en/projects/doha-hills?lang=en"],
  ]) {
    await page.goto(legacy);
    await expect(page).toHaveURL(new URL(destination, "http://127.0.0.1:13100").href);
    await expect(page.getByRole("link", { name: "موقع الافتتاح" })).toHaveCount(0);
    await expect(page.locator('a[href="https://example.test/opening"]')).toHaveCount(0);
    await expect(page.getByText(/15–17 ديسمبر 2026/)).toHaveCount(0);
  }
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "canShare", { value: () => true });
    Object.defineProperty(navigator, "share", { value: async ({ files }: ShareData) => {
      const file = files?.[0];
      const content = await file?.text();
      document.body.dataset.share = JSON.stringify({ name: file?.name, type: file?.type,
        pdf: content?.startsWith("%PDF-"), pages: content?.match(/\/Type \/Page\b/g)?.length });
    } });
  });
  await page.goto("/admin/invitations/opening");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("البريد الإلكتروني").fill("admin@example.test");
  await page.getByLabel("كلمة المرور").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await page.waitForURL(/\/admin(?:\?|$)/);
  await page.goto("/admin/invitations/opening");
  await expect(page.getByLabel("نوع الدعوة")).toHaveValue("private");
  await page.getByLabel("اسم الضيف").fill("أحمد محمد");
  await expect(page.getByLabel("وقت اللقاء المقترح (اختياري)")).toHaveValue("");
  await expect(page.getByLabel("رابط موقع الافتتاح (اختياري)")).toHaveValue("https://example.test/opening");
  const meetingTime = page.getByLabel("وقت اللقاء المقترح (اختياري)");
  for (const invalidTime of ["16:59", "21:00"]) {
    await meetingTime.fill(invalidTime);
    await expect(meetingTime).toHaveAttribute("aria-invalid", "true");
    await page.getByRole("button", { name: "إصدار الدعوة PDF" }).click();
    await expect(page.getByRole("button", { name: "تنزيل PDF" })).toBeDisabled();
  }
  await meetingTime.fill("20:59");
  await expect(meetingTime).toHaveAttribute("aria-invalid", "false");
  await page.getByLabel("رابط موقع الافتتاح (اختياري)").fill("https://example.test/doha");
  await expect(page.locator("#invitation-sheet")).toContainText("الأستاذ / أحمد محمد");
  await expect(page.locator("#invitation-sheet")).toContainText("حفل افتتاح مشروع الدوحة هيلز");
  await expect(page.locator("#invitation-sheet")).toContainText("15–17 ديسمبر 2026");
  await expect(page.locator("#invitation-sheet")).toContainText("يوميًا من 5 مساءً إلى 9 مساءً");
  await expect(page.locator("#invitation-sheet")).not.toContainText("منصتها العقارية");
  await expect(page.locator("#invitation-sheet").getByRole("img", { name: "رمز الموقع" })).toBeVisible();
  await page.getByRole("button", { name: "إصدار الدعوة PDF" }).click();
  for (const name of ["واتساب", "البريد الإلكتروني"]) {
    await page.getByRole("button", { name, exact: true }).click({ timeout: 45000 });
    await expect.poll(() => page.locator("body").getAttribute("data-share")).toBe(
      JSON.stringify({ name: "دعوة خاصة - أحمد محمد.pdf", type: "application/pdf", pdf: true, pages: 1 }),
    );
    await page.locator("body").evaluate((body) => delete body.dataset.share);
  }
});
