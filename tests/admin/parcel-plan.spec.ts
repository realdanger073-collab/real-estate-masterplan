import { expect, test } from "@playwright/test";
import { parsePlanImport } from "../../lib/plan-import";

const fixture = "http://127.0.0.1:13912";

function feature(plot: string, x = 39.137, y = 21.836) {
  return {
    type: "Feature",
    properties: { block_number: "A", plot_number: plot, street_width_m: 20, land_use: "سكني" },
    geometry: { type: "Polygon", coordinates: [[[x, y], [x + 0.0002, y], [x + 0.0002, y + 0.0002], [x, y + 0.0002], [x, y]]] },
  };
}
function collection(...features: ReturnType<typeof feature>[]) {
  return JSON.stringify({ type: "FeatureCollection", features });
}

test("validates WGS84, rings, identities and positive-area intersections", () => {
  expect(parsePlanImport(collection(feature("101"), feature("102", 39.138)), "doha-hills")).toHaveLength(2);
  expect(() => parsePlanImport(collection(feature("101"), feature("101", 39.138)), "doha-hills")).toThrow(/رقم مكرر/);
  expect(() => parsePlanImport(collection(feature("101"), feature("102", 39.1371)), "doha-hills")).toThrow(/تداخل/);
  expect(() => parsePlanImport(collection(feature("101", 510000, 2408000)), "doha-hills")).toThrow(/WGS84/);
  expect(() => parsePlanImport(collection(feature("101", 21.83, 39.13)), "doha-hills")).toThrow(/الموقع المرجعي/);
  const open = feature("101");
  open.geometry.coordinates[0].pop();
  expect(() => parsePlanImport(collection(open), "doha-hills")).toThrow();
  const crossing = feature("101");
  crossing.geometry.coordinates[0] = [[39.137, 21.836], [39.1373, 21.8363], [39.1373, 21.836], [39.137, 21.83625], [39.137, 21.836]];
  expect(() => parsePlanImport(collection(crossing), "doha-hills")).toThrow();
});

test("admin imports approved boundaries and the road map, filters, details and sales link use the published parcel", async ({ page, request }) => {
  await request.post(fixture + "/__fixture/reset");
  await request.post(fixture + "/__fixture/plan");
  await page.goto("/admin/login");
  await page.locator("[name=email]").fill("admin@example.test");
  await page.locator("[name=password]").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  await page.goto("/admin?section=masterplan");
  await page.getByText("استيراد مخطط GeoJSON").click();
  const editor = page.getByRole("textbox", { name: "محتوى GeoJSON" });
  await editor.fill(collection(feature("missing")));
  await page.getByRole("button", { name: "معاينة والتحقق" }).click();
  await expect(page.getByText(/لا يوجد سجل عقاري فعلي مطابق/)).toBeVisible();
  await editor.fill(collection(feature("101")));
  await page.getByRole("button", { name: "معاينة والتحقق" }).click();
  await expect(page.getByText("تم التحقق من تطابق 1 قطعة.")).toBeVisible();
  await page.getByRole("checkbox", { name: /أؤكد اعتماد الإحداثيات/ }).check();
  await page.getByRole("button", { name: "اعتماد الدفعة" }).click();
  await expect(page.getByText("تم حفظ حدود 1 قطعة مع سجل الإصدارات.")).toBeVisible();
  await page.getByRole("button", { name: "معاينة والتحقق" }).click();
  await expect(page.getByText(/استبدال حدود مسجلة/)).toBeVisible();

  await page.route("https://tiles.openfreemap.org/styles/liberty", route => route.fulfill({
    json: { version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf", sources: {}, layers: [{ id: "background", type: "background" }] },
  }));
  await page.route("https://tiles.openfreemap.org/fonts/**", route => route.fulfill({ body: "" }));
  await page.goto("/ar/masterplan?project=doha-hills");
  await expect(page.getByRole("button", { name: /قطعة 101/ })).toBeVisible();
  await expect(page.getByText("DRAFT-XX")).toHaveCount(0);
  await expect(page.getByText("D-99")).toHaveCount(0);
  await expect(page.locator("main canvas.maplibregl-canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "عرض خريطة الطرق", exact: true }).click();
  const map = page.getByRole("region", { name: "خريطة طرق المشروع" });
  const canvas = map.locator("canvas.maplibregl-canvas");
  await expect(canvas).toBeVisible();
  await expect(map.getByRole("button", { name: "تكبير" })).toBeVisible();
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  await expect(async () => {
    await canvas.click({ position: { x: box!.width / 2, y: box!.height / 2 } });
    await expect(page.getByRole("dialog", { name: "تفاصيل القطعة 101" })).toBeVisible({ timeout: 500 });
  }).toPass();
  const details = page.getByRole("dialog", { name: "تفاصيل القطعة 101" });
  await expect(details).toBeVisible();
  await expect(details.getByText("سكني")).toBeVisible();
  await expect(details.getByText("السعر الإجمالي")).toBeVisible();
  await expect(details.getByText("متاحة", { exact: true })).toBeVisible();
  await expect(details.getByText("عرض الشارع")).toBeVisible();
  await expect(details.getByText("الواجهة", { exact: true })).toHaveCount(0);
  await details.getByRole("button", { name: "تواصل مع المبيعات" }).click();
  const lead = page.getByRole("dialog", {name:"تواصل مباشر مع المبيعات"});
  await expect(lead).toBeVisible();
  await expect(lead.locator('input[name="name"]')).toHaveAttribute("required", "");
  await expect(lead.locator('input[name="phone"]')).toHaveAttribute("required", "");
  await expect(lead.locator('a[href*="wa.me"]')).toHaveCount(0);
  const message = lead.locator('textarea[name="message"]');
  await expect(message).toBeVisible();
  await expect(message).toBeEditable();
  await lead.locator('input[name="name"]').fill("محمد أحمد");
  const context = await message.inputValue();
  expect(context).toContain("معكم محمد أحمد،");
  expect(context).toContain("رقم 101، بلك A");
  expect(context).toMatch(/\/ar\/properties\/ccddd/);
  await lead.getByRole("button", { name: "إغلاق النموذج" }).click();
  const property = await details.getByRole("link", { name: "رابط القطعة" }).getAttribute("href");
  await details.getByRole("button", { name: "إغلاق" }).click();
  await page.getByRole("region", { name: "استكشاف القطع" }).locator("summary").filter({ hasText: "البحث والتصفية" }).click();
  await page.getByRole("searchbox", { name: "رقم القطعة أو البلوك" }).fill("A 101");
  await expect(page.getByRole("button", { name: /قطعة 101/ })).toBeVisible();
  await page.getByRole("spinbutton", { name: "المساحة من (م²)" }).fill("600");
  await expect(page.getByText("لا توجد قطع تطابق عوامل التصفية.")).toBeVisible();
  await expect(canvas).toBeVisible();
  await page.getByRole("spinbutton", { name: "المساحة من (م²)" }).clear();
  await page.getByRole("spinbutton", { name: "السعر إلى (ر.س)" }).fill("499999");
  await expect(page.getByText("لا توجد قطع تطابق عوامل التصفية.")).toBeVisible();
  await page.getByRole("spinbutton", { name: "السعر إلى (ر.س)" }).clear();
  await page.getByRole("combobox", { name: "الحالة" }).selectOption("sold");
  await expect(page.getByText("لا توجد قطع تطابق عوامل التصفية.")).toBeVisible();
  await page.goto(property ?? "/");
  await expect(page.getByRole("button", { name: "تواصل مع المبيعات" })).toBeVisible();
  await page.goto("/en/masterplan");
  await page.getByRole("complementary", { name: "Projects" }).getByRole("link", { name: /Doha Hills/ }).click();
  await expect(page.getByRole("button", { name: /Plot 101/ })).toBeVisible();
});
