import { expect, test } from "@playwright/test";

const fixture = "http://127.0.0.1:13912";

test("service WhatsApp requires a saved name and phone and blocks navigation on failure", async ({page,request}) => {
  await request.post(fixture + "/__fixture/reset");
  let navigated = false;
  await page.route("https://wa.me/**", async route => {
    const state = await (await request.get(fixture + "/__fixture/state")).json();
    expect(state.inquiries.filter((row:{name:string})=>row.name==="عميل خدمة تجريبي")).toHaveLength(1);
    expect(new URL(route.request().url()).pathname).toBe("/966566874411");
    expect(new URL(route.request().url()).searchParams.get("text")).toContain("أرغب في معرفة التفاصيل");
    navigated = true;
    await route.fulfill({body:"Test WhatsApp destination", contentType:"text/plain"});
  });
  await page.goto("/ar/services");
  await page.getByRole("button",{name:"استفسر عبر واتساب",exact:true}).first().click();
  const lead=page.getByRole("dialog",{name:"تواصل مباشر مع المبيعات"});
  await expect(lead).toBeVisible();
  const next=lead.getByRole("button",{name:"متابعة إلى واتساب"});
  await next.click();
  await expect(lead.getByLabel("الاسم")).toBeFocused();
  await expect(lead.locator('a[href*="wa.me"]')).toHaveCount(0);
  const message = lead.locator('textarea[name="message"]');
  await expect(message).toHaveValue(/استفسار عن خدمة:/);
  await message.fill((await message.inputValue()) + " — أرغب في معرفة التفاصيل");
  await lead.getByLabel("الاسم").fill("عميل خدمة تجريبي");
  await expect(message).toHaveValue(/معكم عميل خدمة تجريبي،/);
  await expect(message).toHaveValue(/أرغب في معرفة التفاصيل/);
  await lead.getByLabel("رقم الجوال").fill("0500000000");
  await page.waitForTimeout(1300);
  await request.post(fixture + "/__fixture/fail?table=inquiries");
  try {
    await next.click();
    await expect(lead.getByRole("alert")).toContainText("تعذر حفظ البيانات مؤقتًا");
    await expect(lead.getByRole("alert")).not.toContainText("تحقق من الاسم");
    expect(navigated).toBe(false);
    await expect(lead.getByLabel("الاسم")).toHaveValue("عميل خدمة تجريبي");
    await expect(lead.getByLabel("رقم الجوال")).toHaveValue("0500000000");
  } finally {
    await request.post(fixture + "/__fixture/fail");
  }
  await next.click();
  await expect(page).toHaveURL(/https:\/\/wa\.me\/966566874411/);
  expect(navigated).toBe(true);
  const state=await (await request.get(fixture + "/__fixture/state")).json();
  const row=state.inquiries.find((r:{name:string})=>r.name==="عميل خدمة تجريبي");
  expect(row.phone).toBe("0500000000");
  expect(row.email).toBeNull();
  expect(row.message).toContain("استفسار عن خدمة:");
  expect(row.message).toContain("أرغب في معرفة التفاصيل");
  expect(row.message).toContain("معكم عميل خدمة تجريبي،");
  expect((await request.get(fixture + "/rest/v1/inquiries")).status()).toBe(403);
  const unauthorized=await request.get("/admin/clients/export",{maxRedirects:0});
  expect(unauthorized.status()).toBeGreaterThanOrEqual(300);
});

test("inquiry and purchase interest WhatsApp buttons persist in the original registers without email", async ({page,request}) => {
  await request.post(fixture + "/__fixture/reset");
  await page.route("https://wa.me/**", route => route.fulfill({body:"Test WhatsApp destination", contentType:"text/plain"}));
  await page.goto("/ar/services");
  const form=page.locator('main form').filter({has:page.locator('textarea[name="message"]')});
  const message = form.locator('textarea[name="message"]');
  await expect(message).toHaveValue(/خدمات عوايد العقارية/);
  await message.fill("أرغب في الاستفسار عن خدمات التسويق العقاري.");
  await form.locator('input[name="name"]').fill("استفسار تجريبي");
  await form.locator('input[name="phone"]').fill("0500000002");
  await page.waitForTimeout(1300);
  await form.getByRole("button",{name:"واتساب — تواصل مع المبيعات"}).click();
  await expect(page).toHaveURL(/https:\/\/wa\.me\/966566874411/);
  let state=await (await request.get(fixture + "/__fixture/state")).json();
  expect(state.inquiries.filter((r:{name:string})=>r.name==="استفسار تجريبي")).toHaveLength(1);
  expect(new URL(page.url()).searchParams.get("text")).toBe("أرغب في الاستفسار عن خدمات التسويق العقاري.");
  expect(state.inquiries).toEqual(expect.arrayContaining([expect.objectContaining({name:"استفسار تجريبي", message:"أرغب في الاستفسار عن خدمات التسويق العقاري."})]));
  await page.goto("/ar/services");
  const ordinary = page.locator('main form').filter({has:page.locator('textarea[name="message"]')});
  await ordinary.locator('input[name="name"]').fill("استفسار دون بريد");
  await ordinary.locator('input[name="phone"]').fill("0500000004");
  await page.waitForTimeout(1300);
  await ordinary.getByRole("button",{name:"إرسال",exact:false}).first().click();
  await expect(ordinary.getByRole("status").filter({hasText:/تم/})).toBeVisible();
  state=await (await request.get(fixture + "/__fixture/state")).json();
  expect(state.inquiries).toEqual(expect.arrayContaining([expect.objectContaining({name:"استفسار دون بريد",phone:"0500000004",email:null})]));
  await page.goto("/riwa2");
  const notes = page.locator('#interest textarea[name="notes"]');
  await expect(notes).toHaveValue(/رواء 2/);
  await page.getByLabel("اسم العميل").fill("رغبة تجريبية");
  await expect(notes).toHaveValue(/معكم رغبة تجريبية،/);
  await notes.fill((await notes.inputValue()) + " أرغب في معرفة موعد الطرح.");
  await page.getByLabel("رقم الجوال").fill("0500000003");
  await page.locator("#interest form").getByRole("button",{name:"واتساب — تواصل مع المبيعات"}).click();
  await expect(page).toHaveURL(/https:\/\/wa\.me\/966566874411/);
  state=await (await request.get(fixture + "/__fixture/state")).json();
  expect(state.customer_requests).toEqual([expect.objectContaining({name:"رغبة تجريبية",phone:"0500000003",project:"riwa-2",category:"interest",notes:expect.stringContaining("أرغب في معرفة موعد الطرح.")})]);
  expect(new URL(page.url()).searchParams.get("text")).toContain("رواء 2");
  expect(new URL(page.url()).searchParams.get("text")).toContain("معكم رغبة تجريبية،");
  expect(new URL(page.url()).searchParams.get("text")).toContain("أرغب في معرفة موعد الطرح.");
});


test("contact inquiry keeps phone and message on failure, and validates before opening WhatsApp", async ({page,request}) => {
  await request.post(fixture + "/__fixture/reset");
  await page.goto("/ar/about#contact");
  const form = page.locator("#contact form");
  const name = form.locator('input[name="name"]');
  const phone = form.locator('input[name="phone"]');
  const message = form.locator('textarea[name="message"]');
  const whatsapp = form.getByRole("button", {name:"واتساب — تواصل مع المبيعات"});
  await name.fill("عميل اختبار");
  await expect(message).toHaveValue(/معكم عميل اختبار،/);
  await whatsapp.click();
  await expect(phone).toBeFocused();
  await expect(form).toContainText("فضلاً أدخل رقم الجوال");
  await expect(name).toHaveValue("عميل اختبار");
  await phone.fill("٠٥٠٠٠٠٠٠٠٥");
  await message.fill((await message.inputValue()) + " تفاصيل إضافية");
  await page.waitForTimeout(1300);
  await request.post(fixture + "/__fixture/fail?table=inquiries");
  try {
    await whatsapp.click();
    await expect(form.getByRole("alert")).toBeVisible();
    await expect(phone).toHaveValue("٠٥٠٠٠٠٠٠٠٥");
    await expect(message).toHaveValue(/تفاصيل إضافية/);
    await expect(name).toHaveValue("عميل اختبار");
  } finally {
    await request.post(fixture + "/__fixture/fail");
  }
  await page.route("https://wa.me/**", route => route.fulfill({body:"Mock destination",contentType:"text/plain"}));
  await whatsapp.click();
  await expect(page).toHaveURL(/https:\/\/wa\.me\/966566874411/);
  const db = await (await request.get(fixture + "/__fixture/state")).json();
  expect(db.inquiries).toEqual(expect.arrayContaining([expect.objectContaining({name:"عميل اختبار",phone:"0500000005",message:expect.stringContaining("معكم عميل اختبار،")})]));
});

test("plot 53 message updates immediately when name is entered and edited", async ({page,request}) => {
  await request.post(fixture + "/__fixture/reset");
  await request.post(fixture + "/__fixture/doha-published");
  await page.goto("/doha?plot=53");
  await page.locator("dialog[open]").getByRole("button",{name:"واتساب",exact:true}).click();
  const dialog = page.getByRole("dialog",{name:"تواصل مباشر مع المبيعات"});
  const name = dialog.locator('input[name="name"]');
  const message = dialog.locator('textarea[name="message"]');
  await expect(message).toHaveValue(/53/);
  await name.fill("محمد أحمد");
  await expect(message).toHaveValue(/معكم محمد أحمد،/);
  await message.fill((await message.inputValue()) + " — تفاصيل إضافية");
  await name.fill("محمد علي");
  await expect(message).toHaveValue(/معكم محمد علي،/);
  await expect(message).toHaveValue(/تفاصيل إضافية/);
  await expect(message).not.toHaveValue(/معكم محمد أحمد،/);
  await expect(dialog.locator('a[href*="wa.me"]')).toHaveCount(0);
});


for (const locale of ["ar", "en"] as const) {
  test(`plot 53 ${locale} saves exactly once before opening WhatsApp and allows a failed save to be retried`, async ({ page, request }) => {
    test.setTimeout(120_000);
    await request.post(fixture + "/__fixture/reset");
    await request.post(fixture + "/__fixture/doha-published");
    const ar = locale === "ar";
    const name = ar ? "عميل اختبار عربي" : "Bilingual QA customer";
    const phone = "0500000013";
    const plotId = "da722001-0510-4000-8000-000000000053";
    let handoff = false;
    await page.route("https://wa.me/**", async route => {
      const db = await (await request.get(fixture + "/__fixture/state")).json();
      const rows = db.inquiries.filter((row: { name: string }) => row.name === name);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ name, phone, plot_id: plotId, email: null });
      expect(new URL(route.request().url()).searchParams.get("text")).toContain("53");
      handoff = true;
      await route.fulfill({ body: "Isolated WhatsApp test destination", contentType: "text/plain" });
    });
    await page.goto("/" + locale + "/projects/doha-hills?plot=53");
    const plot = page.locator("dialog[open]").filter({ has: page.getByRole("button", { name: ar ? "واتساب" : "WhatsApp", exact: true }) });
    await plot.getByRole("button", { name: ar ? "واتساب" : "WhatsApp", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: ar ? "تواصل مباشر مع المبيعات" : "Contact sales directly", exact: true });
    await dialog.locator('input[name="name"]').fill(name);
    await dialog.locator('input[name="phone"]').fill(phone);
    const message = dialog.locator('textarea[name="message"]');
    await expect(message).toHaveValue(/53/);
    const draft = await message.inputValue();
    await page.waitForTimeout(1300);
    await request.post(fixture + "/__fixture/fail?table=inquiries");
    const submit = dialog.getByRole("button", { name: ar ? "متابعة إلى واتساب" : "Continue to WhatsApp", exact: true });
    try {
      await submit.click();
      await expect(dialog.getByRole("alert")).toContainText(ar ? "تعذر حفظ البيانات مؤقتًا" : "We could not save your details right now");
      await expect(dialog.locator('input[name="phone"]')).toHaveValue(phone);
      await expect(message).toHaveValue(draft);
      expect(handoff).toBe(false);
      const failed = await (await request.get(fixture + "/__fixture/state")).json();
      expect(failed.inquiries.filter((row: { name: string }) => row.name === name)).toHaveLength(0);
    } finally {
      await request.post(fixture + "/__fixture/fail");
    }
    await submit.click();
    await expect(page).toHaveURL(/https:\/\/wa\.me\//);
    expect(handoff).toBe(true);
  });
}
