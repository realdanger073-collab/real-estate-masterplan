import { expect, test } from "@playwright/test";

test("quote prices remain fixed and quoted rates apply independently", async ({ page, request }) => {
  test.setTimeout(180_000);
  const fixture = "http://127.0.0.1:13912";
  await request.post(fixture + "/__fixture/reset");
  await request.post(fixture + "/__fixture/doha-published");
  await page.goto("/admin/login");
  await page.getByLabel("البريد الإلكتروني").fill("admin@example.test");
  await page.getByLabel("كلمة المرور").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await page.waitForURL(/\/admin(?:\?|$)/);
  const clientId = "f523ee4f-5c9c-4e25-8829-a497cc13a139";
  const name = "عميل الاختبار";
  await request.post(fixture + "/rest/v1/project_content", { data: {
    key: "crm:" + clientId,
    value: { name, phone: "0500000000", email: "quote@example.test", project: "doha-hills", stage: "potential", contacts: [] },
  } });
  await page.goto("/admin/clients");
  const record = page.locator("details").filter({ hasText: name });
  await record.locator("summary").click();
  await record.getByRole("link", { name: "عروض أسعار العميل" }).click();
  await expect(page).toHaveURL(/\/admin\/sales\?customer=/);
  await expect(page.getByRole("textbox", { name: "اسم العميل" })).toHaveValue(name);
  await expect(page.getByLabel("رقم جوال العميل")).toHaveValue("0500000000");
  await page.locator('input[value="preview-1"]').check();
  await page.locator('input[value="preview-2"]').check();
  await expect(page.getByLabel(/البريد الإلكتروني للعميل/)).toHaveValue("quote@example.test");
  await expect(page.getByText("2.5%", {exact:true})).toBeVisible();
  await expect(page.getByText("5%", {exact:true})).toBeVisible();
  await expect(page.locator('input[name="brokerage"]')).toHaveCount(0);
  // Inject conflicting client values; server must ignore them.
  await page.locator('form').filter({has:page.getByRole("button",{name:"إصدار العرض"})}).evaluate(form=>{for(const [name,value] of Object.entries({brokerage:"99",vat:"15",transfer:"0"})){const input=document.createElement("input");input.type="hidden";input.name=name;input.value=value;form.append(input)}});
  await expect(page.getByText("الإجمالي", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "إصدار العرض" }).click();
  await expect(page).toHaveURL(/\/admin\/sales\/[a-f0-9-]{36}$/, { timeout: 60_000 });
  await expect(page.getByText(/السعي \(2.5% من قيمة الأراضي\)/)).toBeVisible();
  await expect(page.getByText(/ضريبة السعي/)).toHaveCount(0);
  await expect(page.getByText(/ضريبة التصرفات العقارية \(5% من قيمة الأراضي\)/)).toBeVisible();
  const { project_content, plots } = await (await request.get(fixture + "/__fixture/state")).json();
  const quote = project_content.find((row: {key: string}) => row.key.startsWith("sales-quote:")).value;
  expect(quote.items).toHaveLength(2);
  expect(quote).toMatchObject({ customerRef: "crm:" + clientId, customer: name, email: "quote@example.test" });
  await expect(page.getByText(/الأسعار قابلة للتغير/)).toBeVisible();
  await expect(page.getByRole("link", { name: "فتح محادثة العميل" })).toHaveAttribute("href", /^https:\/\/wa.me\/966500000000\?text=/);
  await expect(page.getByRole("link", { name: "فتح مسودة البريد" })).toHaveAttribute("href", /^mailto:quote@example\.test/);
  await page.reload();
  await expect(page.getByText(/الأسعار قابلة للتغير/)).toBeVisible();
  await page.getByRole("link", { name: "عروض أسعار العميل" }).click();
  await expect(page.getByRole("link", { name: new RegExp(quote.id) })).toBeVisible();
  expect(quote.rates).toEqual({ brokerage: 2.5, vat: 0, transfer: 5 });
  expect(quote.brokerage).toBe(Math.round(quote.subtotal * 2.5) / 100);
  expect(quote.vat).toBe(0);
  expect(quote.transfer).toBe(Math.round(quote.subtotal * 5) / 100);
  expect(quote.total).toBeCloseTo(quote.subtotal + quote.brokerage + quote.transfer, 2);
  expect(quote.items[0].price).toBe(plots[0].price);
  await page.goto("/admin/sales/" + quote.id);
  const downloadButton=page.getByRole("button",{name:"تنزيل PDF"});
  await expect(downloadButton).toBeEnabled({timeout:60_000});
  const [download]=await Promise.all([page.waitForEvent("download"),downloadButton.click()]);
  const pdf=await download.path();
  expect(pdf).toBeTruthy();
  const bytes=await import("node:fs/promises").then(fs=>fs.readFile(pdf!));
  expect(bytes.subarray(0,5).toString()).toBe("%PDF-");
  expect(bytes.length).toBeGreaterThan(10000);
});
