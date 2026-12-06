import { expect, test, type Page } from "@playwright/test";

const fixture = "http://127.0.0.1:13912";
const realId = "ccddd250-e2f7-46b1-87dd-8ac31b26df01";
const demoId = "ccddd250-e2f7-46b1-87dd-8ac31b26df02";

async function login(page: Page, email = "admin@example.test") {
  await page.goto("/admin/login");
  await page.locator("[name=email]").fill(email);
  await page.locator("[name=password]").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
}

async function saved(page: Page) {
  await expect(page.getByText("تم حفظ التغييرات.", { exact: true })).toBeVisible();
}

async function remove(page: Page, name: string) {
  await page.getByRole("button", { name, exact: true }).click();
  const dialog = page.getByRole("dialog", { name });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "إلغاء" }).click();
  await expect(dialog).not.toBeVisible();
  await page.getByRole("button", { name, exact: true }).click();
  await dialog.getByRole("button", { name: "تأكيد الحذف" }).click();
  await saved(page);
}

test.beforeEach(async ({ request }) => {
  expect((await request.post(fixture + "/__fixture/reset")).ok()).toBeTruthy();
});

test("role guard, collapsible RTL navigation, actual counts, empty and error states", async ({ page, request }) => {
  await page.goto("/admin?section=media");
  await expect(page).toHaveURL(/\/admin\/login/);
  await login(page, "viewer@example.test");
  await expect(page).toHaveURL(/error=not-authorized/);
  await login(page);
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  const metrics = page.getByRole("region", { name: "الإحصائيات الفعلية" });
  await expect(metrics.locator("article").filter({ hasText: "العقارات الفعلية" })).toHaveText(/العقارات الفعلية\s*١$/);
  await expect(metrics.locator("article").filter({ hasText: "أراضٍ مباعة" })).toHaveText(/٠$/);
  await expect(metrics.locator("article").filter({ hasText: "الاستفسارات الجديدة" })).toHaveText(/١٠٣$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const menu = page.getByRole("button", { name: "فتح القائمة" });
  if (await menu.isVisible()) {
    await menu.click();
  } else {
    await page.getByRole("button", { name: "طي القائمة الجانبية" }).click();
    await expect(page.getByRole("button", { name: "توسيع القائمة الجانبية" })).toHaveAttribute("aria-expanded", "false");
    await page.getByRole("button", { name: "توسيع القائمة الجانبية" }).click();
  }
  await page.getByRole("link", { name: "الخدمات والعروض", exact: true }).click();
  await expect(page.getByText("لا يوجد محتوى يطابق عوامل التصفية.")).toBeVisible();
  await request.post(fixture + "/__fixture/fail?table=plots");
  await page.goto("/admin?section=plots");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("تعذر تحميل قائمة العقارات");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});

test("property search, filtering, sort, creation, editing and confirmed deletion", async ({ page, request }) => {
  await login(page);
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  await page.goto("/admin?section=plots&id=" + demoId);
  await expect(page.getByText(/سجل تجريبي محمي/)).toBeVisible();
  await expect(page.getByRole("button", { name: "حذف القطعة" })).toHaveCount(0);
  await page.getByRole("link", { name: "إضافة عقار" }).click();
  const create = page.getByRole("region", { name: "إضافة عقار" });
  await create.getByLabel("رقم القطعة", { exact: true }).fill("202");
  await create.getByLabel("رقم البلوك").fill("B");
  await create.getByLabel("المساحة بالمتر المربع").fill("700");
  await create.getByLabel("عنوان العقار").fill("عقار الاختبار");
  page.once("dialog", (dialog) => dialog.accept());
  await create.getByRole("checkbox", { name: "نشر للعامة" }).check();
  await page.getByRole("button", { name: "إضافة القطعة" }).click();
  await saved(page);
  await page.getByRole("combobox", { name: "الترتيب" }).selectOption("area");
  await page.getByRole("button", { name: "تطبيق" }).click();
  await expect(page.getByRole("table", { name: "سجل القطع" }).getByRole("row").nth(1)).toContainText("عقار الاختبار");
  await page.getByRole("searchbox", { name: "البحث" }).fill("الاختبار");
  await page.getByLabel("تصفية حسب الحالة").selectOption("available");
  await page.getByLabel("الترتيب").selectOption("area");
  await page.getByRole("button", { name: "تطبيق" }).click();
  await expect(page.getByRole("table", { name: "سجل القطع" }).getByRole("row")).toHaveCount(2);
  await page.getByRole("link", { name: "تعديل العقار" }).click();
  await page.getByRole("region", { name: "تعديل العقار" }).getByRole("combobox", { name: "الحالة", exact: true }).selectOption("reserved");
  await page.getByRole("button", { name: "حفظ العقار" }).click();
  await saved(page);
  const state = await (await request.get(fixture + "/__fixture/state", { maxRetries: 2 })).json();
  expect(state.plots.find((plot: { plot_number: string }) => plot.plot_number === "202")).toMatchObject({ status: "reserved", is_published: true });
  await remove(page, "حذف القطعة");
  await expect(page.getByText("العقار المحدد غير متاح.")).toBeVisible();
});

test("masterplan version edits, upload and delete property images", async ({ page, request }) => {
  await login(page);
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  await page.goto("/admin?section=masterplan&id=" + realId);
  await page.getByText("معاينة المخطط التفاعلي الحالي").click();
  await expect(page.getByRole("button", { name: "تكبير", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "تكبير", exact: true }).click();
  await page.getByLabel("بيانات الحدود").fill("[]");
  await page.getByRole("button", { name: "حفظ حدود القطعة" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("تعذر إكمال العملية");
  await page.getByLabel("بيانات الحدود").fill('{"type":"Polygon","coordinates":[[[39,21],[40,21],[40,22],[39,21]]]}');
  await page.getByRole("button", { name: "حفظ حدود القطعة" }).click();
  await saved(page);
  await expect(page.getByText("الإصدار 1", { exact: false })).toBeVisible();
  await page.goto("/admin?section=media&id=" + realId);
  await page.getByLabel("رفع صورة رئيسية").setInputFiles({
    name: "local.png", mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jB1sAAAAASUVORK5CYII=", "base64"),
  });
  await page.getByRole("button", { name: "حفظ الوسائط" }).click();
  await saved(page);
  await expect(page.getByRole("img", { name: /صورة القطعة 101/ })).toBeVisible();
  await remove(page, "حذف الصورة");
  await expect(page.getByText("لا توجد صور مرتبطة بهذه القطعة.")).toBeVisible();
  const state = await (await request.get(fixture + "/__fixture/state", { maxRetries: 2 })).json();
  expect(state.files).toEqual([]);
  expect(state.plots[0].geometry_version).toBe(2);
});

test("services, offers, individual and bulk inquiry updates, CSV, company settings and audit", async ({ page, request }) => {
  await login(page);
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  for (const { kind, label } of [{ kind: "services", label: "الخدمة" }, { kind: "offers", label: "العرض" }]) {
    await page.goto("/admin?section=content&mode=new&kind=" + kind);
    await page.getByLabel("اسم " + label).fill("محتوى الاختبار " + label);
    await page.getByLabel("وصف " + label).fill("وصف تجريبي مخصص للتحقق من عمليات الإدارة");
    await page.getByRole("button", { name: "إضافة " + label }).click();
    await saved(page);
    await page.getByRole("link", { name: "تعديل " + label }).click();
    const editor = page.getByRole("region", { name: "تعديل " + label });
    await editor.getByLabel("اسم " + label).fill("محتوى محدّث " + label);
    await page.getByRole("button", { name: "حفظ " + label }).click();
    await saved(page);
    await expect(page.getByRole("cell", { name: "محتوى محدّث " + label })).toBeVisible();
    await remove(page, "حذف " + label);
    await expect(page.getByText("لا يوجد محتوى يطابق عوامل التصفية.")).toBeVisible();
  }
  await page.goto("/admin?section=inquiries");
  await page.getByRole("link", { name: "التالي", exact: true }).click();
  await expect(page.getByRole("navigation", { name: "صفحات النتائج" })).toContainText("صفحة ٢");
  await page.getByRole("searchbox", { name: "البحث" }).fill("عميل قديم");
  await page.getByLabel("الترتيب").selectOption("oldest");
  await page.getByRole("button", { name: "تطبيق" }).click();
  await expect(page.getByRole("link", { name: "local0@example.test", exact: true })).toBeVisible();
  await page.getByText("عرض التفاصيل").click();
  await page.getByRole("combobox", { name: "حالة الطلب", exact: true }).selectOption("closed");
  await page.getByRole("button", { name: "تحديث الحالة" }).click();
  await saved(page);
  await page.getByRole("checkbox", { name: "تحديد استفسار عميل قديم" }).check();
  await page.getByRole("button", { name: "تحديث المحدد" }).click();
  await saved(page);
  const csv = await page.request.get("/admin/inquiries/export?status=contacted");
  expect(csv.headers()["content-type"]).toContain("text/csv");
  expect(await csv.text()).toContain("عميل قديم");
  await page.goto("/admin?section=settings");
  await page.getByLabel("اسم الشركة بالعربية").fill("عوايد للاختبار");
  await page.getByLabel("البريد الإلكتروني").fill("company@example.test");
  await page.getByRole("button", { name: "حفظ بيانات الموقع" }).click();
  await saved(page);
  const state = await (await request.get(fixture + "/__fixture/state", { maxRetries: 2 })).json();
  expect(state.project_content[0].value.company_name_ar).toBe("عوايد للاختبار");
  await page.goto("/admin?section=audit");
  await page.getByText("عرض التغيير").click();
  await expect(page.getByText(/"old": "reserved"/)).toBeVisible();
  await page.getByRole("button", { name: "تسجيل الخروج" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
});
