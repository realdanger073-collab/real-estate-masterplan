import { expect, test } from "@playwright/test";
import { readCadReview } from "../../lib/cad-review";
import { propertyIds } from "../../lib/property-selection";

const fixture = "http://127.0.0.1:13912";
const first = "ccddd250-e2f7-46b1-87dd-8ac31b26df01";
const demo = "ccddd250-e2f7-46b1-87dd-8ac31b26df02";
const cad = { parcels: [
  { handle: 1, numberLabels: ["45"], blockLabels: ["10"], areaLabels: ["600 m²"], ring: [[0, 0], [20, 0], [20, 30], [0, 30], [0, 0]] },
  { handle: 2, numberLabels: ["46"], blockLabels: ["11"], areaLabels: [], ring: [[21, 0], [41, 0], [41, 30], [21, 30], [21, 0]] },
] };

test("validates CAD review and bounds favorite request inputs", () => {
  expect(propertyIds([first.toUpperCase(), first, "invalid", demo], 1)).toEqual([first]);
  expect(readCadReview(JSON.stringify(cad)).map((row) => row.label)).toEqual([[10, 15], [31, 15]]);
  expect(readCadReview(JSON.stringify({ parcels: [...cad.parcels, { ...cad.parcels[0], handle: 3 }] }))).toHaveLength(1);
});

test("favorites compare three public parcels and property sheets use the canonical QR", async ({ page, request }, info) => {
  await request.post(fixture + "/__fixture/reset");
  await request.post(fixture + "/__fixture/customer");
  await page.goto("/en/properties?q=plot%20101&block=A");
  await expect(page.getByRole("button", { name: /Add to favorites/ })).toHaveCount(1);
  await expect(page.locator("div[lang=en]")).toHaveAttribute("dir", "ltr");
  await page.getByRole("button", { name: /Add to favorites/ }).first().click();
  await expect(page.getByRole("button", { name: /Remove favorite/ }).first()).toBeEnabled();
  await page.getByRole("link", { name: "Favorites and comparison" }).click();
  await expect(page.getByRole("heading", { name: "Favorites" })).toBeVisible();
  await expect(page.getByRole("checkbox")).toHaveCount(1);
  const state = await (await request.get(fixture + "/__fixture/state")).json();
  const saved = state.plots.map((row: { id: string }) => row.id);
  await page.evaluate((ids) => localStorage.setItem("awaed:favorites:v1", JSON.stringify(ids)), saved);
  await page.reload();
  const choices = page.getByRole("checkbox", { name: "Add to comparison" });
  await expect(choices).toHaveCount(4);
  for (let index = 0; index < 3; index++) await choices.nth(index).check();
  await expect(choices.nth(3)).toBeDisabled();
  const comparison = page.getByRole("heading", { name: "Compare plots" });
  await expect(comparison).toBeVisible();
  await expect(comparison.locator("..").getByRole("article")).toHaveCount(3);
  await page.goto("/en/properties/" + first);
  await expect(page.getByText("Brokerage (2.5%)", {exact:true})).toBeVisible();
  await expect(page.getByText("Real estate transaction tax (5%)", {exact:true})).toBeVisible();
  await expect(page.locator("output")).toContainText("537,500");
  await page.goto("/ar/properties/" + first);
  await expect(page.getByText("السعي (2.5%)", {exact:true})).toBeVisible();
  await expect(page.locator("output")).toBeVisible();
  await page.goto("/en/properties/" + first + "/sheet");
  await expect(page.locator("img[alt='QR code for the property link']")).toHaveAttribute("src", /^data:image\/gif/);
  await expect(page.getByRole("link", { name: /127\.0\.0\.1/ })).toHaveAttribute("href", `http://127.0.0.1:13100/en/properties/${first}`);
  if (info.project.name === "admin-desktop" && process.env.AWAED_TEST_PDF_DIR) {
    await page.emulateMedia({ media: "print" });
    await page.pdf({ path: process.env.AWAED_TEST_PDF_DIR + "/awaed-sheet-en.pdf", format: "A4", printBackground: true });
    await page.goto("/ar/properties/" + first + "/sheet");
    await page.pdf({ path: process.env.AWAED_TEST_PDF_DIR + "/awaed-sheet-ar.pdf", format: "A4", printBackground: true });
  }
  expect((await request.get("/en/properties/" + demo + "/sheet")).status()).toBe(404);
});

test("local CAD view filters and selects a parcel without uploading it", async ({ page, request }, info) => {
  await request.post(fixture + "/__fixture/reset");
  await page.goto("/admin?section=masterplan");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel(/البريد/).fill("admin@example.test");
  await page.locator("[name=password]").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  await page.goto("/admin?section=masterplan");
  await page.getByText("المخطط التجريبي المحلي", { exact: true }).click();
  const cadFile = { name: "fixture-review.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(cad)) };
  await page.getByLabel("ملف نتائج التدقيق").setInputFiles(cadFile);
  {
    await page.getByLabel("البلوك", { exact: true }).last().fill("10");
    await expect(page.getByRole("button", { name: "القطعة 46 بلك 11" })).toHaveCount(0);
    await page.getByRole("button", { name: "القطعة 45 بلك 10" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText(/المساحة المدونة 600/)).toBeVisible();
  }
  const map = page.locator("svg[aria-label='حدود القطع التجريبية']");
  const initialView = await map.getAttribute("viewBox");
  await page.getByRole("button", { name: "تكبير", exact: true }).click();
  await expect(map).not.toHaveAttribute("viewBox", initialView!);
  const before = await map.getAttribute("viewBox");
  await page.getByRole("button", { name: "تحريك الخريطة يمينًا" }).click();
  await expect(map).not.toHaveAttribute("viewBox", before!);
  if (process.env.AWAED_TEST_CAD_DIR && info.project.name === "admin-desktop") {
    for (const [name, count] of [["001", 256], ["002", 404]]) {
      await page.getByLabel("ملف نتائج التدقيق").setInputFiles(`${process.env.AWAED_TEST_CAD_DIR}/${name}-unverified-candidates.json`);
      await expect(page.getByText(`${count} قطعة مطابقة`)).toBeVisible();
    }
  }
});
