import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("private reconciliation export and branded marketing PNG", async ({ page, request }) => {
  await request.post("http://127.0.0.1:13912/__fixture/reset");
  await request.post("http://127.0.0.1:13912/__fixture/doha-published");
  await page.goto("/admin/login");
  await page.locator("[name=email]").fill("admin@example.test");
  await page.locator("[name=password]").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  const csv = await page.request.get("/admin/pricing/reconciliation");
  expect(csv.ok()).toBeTruthy();
  const records = (await csv.text()).trim().split(/\r?\n/);
  expect(records).toHaveLength(72);
  expect(records[32]).toContain(",722,2,residential");
  expect(records[34]).toContain(",724,4,residential");
  await page.goto("/admin/pricing/cards");
  await expect(page.getByRole("img", { name: "رمز QR للقطعة في المعاينة" })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "تنزيل PNG" }).click();
  const asset = await download;
  const file = await asset.path();
  const png = await readFile(file);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080,1080]);
  if (process.env.AWAED_UI_CAPTURE && test.info().project.name === "admin-desktop") {
    await asset.saveAs(process.env.AWAED_UI_CAPTURE + "/doha-card.png");
  }
});
