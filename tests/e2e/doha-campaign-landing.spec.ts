import { expect, test } from "@playwright/test";

test.beforeAll(async ({ request, baseURL }) => {
  if (!baseURL || new URL(baseURL).hostname !== "127.0.0.1") return;
  // Compile the destination before the browser measures navigation on Next dev.
  const response = await request.get("/doha");
  expect(response.ok()).toBe(true);
});

test("Doha campaign landing offers readable controls at 320px without replacing the project", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const response = await page.goto("/doha_pdf");
  expect(response?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const title = page.getByRole("heading", { name: "الدوحة هيلز" });
  await expect(title).toBeVisible();
  const inlineMargins = await title.evaluate(element => {
    const box = element.getBoundingClientRect();
    return Math.min(box.left, innerWidth - box.right);
  });
  expect(inlineMargins).toBeGreaterThanOrEqual(16);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://awaedreal.sa/doha_pdf");
  await expect(page.getByText("صورة توضيحية للتصميم المعماري المقترح.")).toBeVisible();
  await expect(page.getByText("71 قطعة سكنية", { exact: true })).toBeVisible();
  await expect(page.getByText("نظام البناء: ٤ أدوار وملحق، و٦ أدوار وملحق للقطع المحددة على الواجهة", { exact: true })).toBeVisible();
  await expect(page.getByText(/4 أراضٍ تجارية|٤ أراضٍ تجارية/)).toHaveCount(0);

  const plan = page.getByRole("link", { name: "استكشف المخطط", exact: true });
  const interest = page.getByRole("link", { name: "سجّل اهتمامك", exact: true });
  await expect(plan).toHaveAttribute("href", "/doha#project-plan");
  await expect(interest).toHaveAttribute("href", "/doha#contact");
  for (const action of [plan, interest]) {
    expect((await action.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
  await expect(page.getByRole("link", { name: "موقع المشروع" })).toHaveAttribute("href", "https://maps.app.goo.gl/c8E3TzZaRRAFLVpo7?g_st=ic");
  await expect(page.getByRole("link", { name: "واتساب عوايد" })).toHaveAttribute("href", "https://wa.me/966566874411");
  expect(await page.locator("html").evaluate(element => element.scrollWidth)).toBe(320);
  await plan.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/doha#project-plan$/);
  await expect(page.locator("#project-plan")).toBeVisible();
});

test("paid attribution follows internal campaign links and keeps direct contact clean", async ({ page }) => {
  await page.goto("/doha_pdf?utm_source=snapchat&utm_medium=paid_social&utm_campaign=doha_marketing&utm_content=unapproved");
  const link = page.getByRole("link", { name: "استكشف المخطط", exact: true });
  await expect(link).toHaveAttribute("href", "/doha?utm_source=snapchat&utm_medium=paid_social&utm_campaign=doha_marketing#project-plan");
  await expect(page.getByRole("link", { name: "واتساب عوايد" })).toHaveAttribute("href", "https://wa.me/966566874411");
  await expect.poll(() => page.locator("figure img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await Promise.all([
    page.waitForRequest(request => request.isNavigationRequest() && new URL(request.url()).pathname === "/doha"),
    link.click(),
  ]);
  await expect(page).toHaveURL(/\/doha\?utm_source=snapchat&utm_medium=paid_social&utm_campaign=doha_marketing#project-plan$/);
});
