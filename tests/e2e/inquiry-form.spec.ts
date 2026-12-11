import { expect, test } from "@playwright/test";

for (const locale of ["ar", "en"]) {
  test(`${locale}: inquiry form exposes labeled keyboard-operable controls`, async ({ page }) => {
    await page.goto(`/${locale}/about`);
    const contact = page.locator("#contact");
    await expect(contact).toBeVisible();

    const name = contact.getByRole("textbox", { name: locale === "ar" ? /الاسم/ : /name/i });
    const email = contact.getByRole("textbox", { name: locale === "ar" ? /البريد الإلكتروني/ : /email/i });
    const phone = contact.getByRole("textbox", { name: locale === "ar" ? /الجوال/ : /phone/i });
    const message = contact.getByRole("textbox", { name: locale === "ar" ? /نص الاستفسار/ : /message/i });
    const privacy = contact.getByRole("link", { name: locale === "ar" ? "سياسة الخصوصية" : "Privacy policy", exact: true });
    const submit = contact.getByRole("button", { name: locale === "ar" ? /إرسال/ : /send/i });
    const skipLink = page.getByRole("link", { name: locale === "ar" ? /تجاوز إلى المحتوى/ : /skip to content/i });

    // Start at the document beginning and reach the form using keyboard input only.
    await page.keyboard.press("Tab");
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
    for (let step = 0; step < 60; step += 1) {
      if (await name.evaluate((element) => element === document.activeElement)) break;
      await page.keyboard.press("Tab");
    }
    await expect(name).toBeFocused();

    for (const control of [name, email, phone, message, privacy, submit]) {
      await expect(control).toBeVisible();
      await expect(control).toBeEnabled();
    }

    await expect(message).toHaveValue(locale === "ar" ? /عوايد العقارية/ : /Awaed Real Estate/);
    await expect(name).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(email).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(phone).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(message).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(privacy).toBeFocused();
    await expect(privacy).toHaveAttribute("href", `/${locale}/legal/privacy`);
    await page.keyboard.press("Tab");
    await expect(submit).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(privacy).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(message).toBeFocused();
    await message.fill("A keyboard-only inquiry test message.");
    await expect(page.locator("#inquiry-message-count")).toContainText("37");
    // The privacy notice is a working keyboard-accessible link, not a skipped tab stop.
    await page.keyboard.press("Tab");
    await expect(privacy).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/${locale}/legal/privacy$`));
    await expect(page.getByRole("heading", { level: 1, name: locale === "ar" ? "سياسة الخصوصية" : "Privacy policy", exact: true })).toBeVisible();
  });

  test(`${locale}: required fields prevent empty inquiry submission`, async ({ page }) => {
    await page.goto(`/${locale}/about`);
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

test("the Arabic footer contact link opens the enquiry form from another page", async ({ page }) => {
  await page.goto("/ar/projects");
  await page.getByRole("contentinfo").getByRole("link", { name: "تواصل معنا" }).click();
  await expect(page).toHaveURL(/\/ar\/about#contact$/, { timeout: 15_000 });
  await expect(page.locator("#contact textarea[name=message]")).toBeVisible();
});
