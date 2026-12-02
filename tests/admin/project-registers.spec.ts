import { expect, test } from "@playwright/test";

test("pricing drafts and license revisions stay in the private register", async ({ page, request }) => {
  const fixture = "http://127.0.0.1:13912";
  await request.post(fixture + "/__fixture/reset");
  await request.post("http://127.0.0.1:13912/__fixture/doha-published");
  await request.post(fixture + "/rest/v1/project_content", { data: {
    key: "project:doha-hills", value: { name_ar: "الدوحة هيلز", name_en: "Doha Hills", published: true },
  } });
  await page.goto("/admin/login");
  await page.locator("[name=email]").fill("admin@example.test");
  await page.locator("[name=password]").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  await page.goto("/admin?section=pricing");
  await expect(page.getByText(/الإجماليات السابقة أعلى/)).toBeVisible();
  await page.getByLabel("سعر المتر المقترح").fill("3142");
  await page.getByRole("button", { name: "حفظ المسودة" }).click();
  await expect(page.getByText(/٣٬١٤٢.*قيد المراجعة/)).toBeVisible();
  const csv = await page.request.get("/admin/pricing/export");
  expect(csv.headers()["cache-control"]).toContain("no-store");
  const lines = (await csv.text()).trim().split(/\r?\n/);
  expect(lines).toHaveLength(72);
  expect(lines.find((line) => line.startsWith("doha-hills,1,"))).toBe("doha-hills,1,4,3500,,,,pending_final_review");
  await page.goto("/admin?section=projects");
  await page.getByText("التراخيص والتوثيق الداخلي", { exact: true }).click();
  await page.getByLabel("رقم الترخيص").fill("FIXTURE-ONLY-9");
  await page.getByRole("button", { name: "حفظ سجل الترخيص" }).click();
  await expect(page.getByText(/FIXTURE-ONLY-9/)).toBeVisible();
  const publicRegister = await (await request.get(fixture + "/rest/v1/project_content")).json();
  expect(publicRegister.map((row: { key: string }) => row.key)).toEqual(["project:doha-hills"]);
});
