import { expect, test } from "@playwright/test";

for (const locale of ["ar", "en"]) {
  test(`${locale}: inquiry form exposes labeled keyboard-operable controls`, async ({ page }) => {
    await page.goto(`/${locale}`);
    const contact = page.locator("#contact");
    await expect(contact).toBeVisible();

    const name = page.getByRole("textbox", { name: locale === "ar" ? /الاسم/ : /name/i });
    const email = page.getByRole("textbox", { name: locale === "ar" ? /البريد الإلكتروني/ : /email/i });
    const phone = page.getByRole("textbox", { name: locale === "ar" ? /الجوال/ : /phone/i });
    const message = page.getByRole("textbox", { name: locale === "ar" ? /نص الاستفسار/ : /message/i });
    const submit = page.getByRole("button", { name: locale === "ar" ? /إرسال/ : /send/i });

    for (const control of [name, email, phone, message, submit]) {
      await expect(control).toBeVisible();
      await expect(control).toBeEnabled();
    }

    await name.focus();
    await expect(name).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(email).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(phone).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(message).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(submit).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(message).toBeFocused();
    await message.fill("A keyboard-only inquiry test message.");
    await expect(page.locator("#inquiry-message-count")).toContainText("37");
  });

  test(`${locale}: required fields prevent empty inquiry submission`, async ({ page }) => {
    await page.goto(`/${locale}`);
    const submit = page.locator("#contact").getByRole("button", {
      name: locale === "ar" ? /إرسال/ : /send/i,
    });
    await submit.scrollIntoViewIfNeeded();
    await submit.focus();
    await page.keyboard.press("Enter");

    const name = page.locator('#contact input[name="name"]');
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("required", "");
  });
}
