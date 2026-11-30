import { expect, test } from "@playwright/test";
import { parsePlanImport } from "../../lib/plan-import";

const fixture = "http://127.0.0.1:3912";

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

  await page.route("https://maps.googleapis.com/maps/api/js?**", route => route.fulfill({
    contentType: "application/javascript",
    body: `
      window.google = { maps: {
        Map: class {
          constructor(host, options) { this.host = host; host.dataset.mapType = options.mapTypeId; host.dataset.typeControl = options.mapTypeControl; host.dataset.fullscreen = options.fullscreenControl; }
          fitBounds(bounds) { this.host.dataset.bounds = bounds.points.length; }
          getZoom() { return 17; }
          addListener() { return { remove() {} }; }
        },
        LatLngBounds: class {
          points = [];
          extend(point) { this.points.push(point); }
          isEmpty() { return this.points.length === 0; }
          getCenter() { return this.points[0]; }
        },
        Marker: class { setMap() {} setVisible() {} },
        SymbolPath: { CIRCLE: 0 },
        Data: class {
          constructor({ map }) { this.map = map; this.elements = []; }
          addGeoJson(feature) {
            const button = document.createElement("button");
            button.textContent = "Fixture parcel polygon";
            button.onclick = () => this.click({ feature: { getId: () => feature.id } });
            this.map.host.appendChild(button);
            this.elements.push(button);
          }
          setStyle() {}
          addListener(_, click) { this.click = click; return { remove() {} }; }
          setMap() { for (const button of this.elements) button.remove(); }
        }
      }};
    `,
  }));
  await page.goto("/ar/masterplan");
  await expect(page.getByRole("button", { name: /قطعة 101/ })).toBeVisible();
  await expect(page.getByText("DRAFT-XX")).toHaveCount(0);
  await expect(page.getByText("D-99")).toHaveCount(0);
  await page.getByRole("button", { name: "عرض خريطة الطرق" }).click();
  const map = page.getByRole("region", { name: "خريطة طرق المشروع" });
  await expect(map).toHaveAttribute("data-map-type", "roadmap");
  await expect(map).toHaveAttribute("data-type-control", "false");
  await expect(map).toHaveAttribute("data-fullscreen", "true");
  await expect(map).toHaveAttribute("data-bounds", "5");
  await map.getByRole("button", { name: "Fixture parcel polygon" }).click();
  const details = page.getByRole("dialog");
  await expect(details).toBeVisible();
  await expect(details.getByText("سكني")).toBeVisible();
  await expect(details.getByText("عرض الشارع")).toBeVisible();
  await expect(details.getByText("الواجهة", { exact: true })).toHaveCount(0);
  const href = await details.getByRole("link", { name: "تواصل مع المبيعات" }).getAttribute("href");
  const sale = new URL(href ?? "");
  expect(sale.hostname).toBe("wa.me");
  expect(sale.searchParams.get("text")).toContain("رقم 101، بلك A");
  expect(sale.searchParams.get("text")).toMatch(/\/ar\/properties\/ccddd/);
  const property = await details.getByRole("link", { name: "رابط القطعة" }).getAttribute("href");
  await details.getByRole("button", { name: "إغلاق" }).click();
  await page.getByRole("searchbox", { name: "رقم القطعة أو البلك" }).fill("A 101");
  await expect(page.getByRole("button", { name: /قطعة 101/ })).toBeVisible();
  await page.getByRole("spinbutton", { name: "المساحة من (م²)" }).fill("600");
  await expect(page.getByText("لا توجد قطع تطابق عوامل التصفية.")).toBeVisible();
  await expect(map).toHaveAttribute("data-bounds", "5");
  await page.getByRole("spinbutton", { name: "المساحة من (م²)" }).clear();
  await page.getByRole("spinbutton", { name: "السعر إلى (ر.س)" }).fill("499999");
  await expect(page.getByText("لا توجد قطع تطابق عوامل التصفية.")).toBeVisible();
  await page.getByRole("spinbutton", { name: "السعر إلى (ر.س)" }).clear();
  await page.getByRole("combobox", { name: "الحالة" }).selectOption("sold");
  await expect(page.getByText("لا توجد قطع تطابق عوامل التصفية.")).toBeVisible();
  await page.goto(property ?? "/");
  await expect(page.getByRole("link", { name: "تواصل مع المبيعات" })).toBeVisible();
  await page.goto("/en/masterplan");
  await expect(page.getByRole("button", { name: /Plot 101/ })).toBeVisible();
});
