import { expect, test } from "@playwright/test";

test("admin can create and unpublish a project without exposing the catalog draft", async ({ page, request }) => {
  await request.post("http://127.0.0.1:13912/__fixture/reset");
  await page.goto("/admin/login");
  await page.locator("[name=email]").fill("admin@example.test");
  await page.locator("[name=password]").fill("local-test-password");
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await expect(page.getByRole("heading", { name: "نظرة عامة" })).toBeVisible();
  await page.goto("/admin?section=projects");
  await page.getByText("إضافة مشروع", { exact: true }).click();
  await page.getByLabel("معرّف المشروع").fill("fixture-project");
  await page.getByLabel("اسم المشروع بالعربية").fill("مشروع اختبار معزول");
  await page.getByLabel("اسم المشروع بالإنجليزية").fill("Isolated test project");
  await page.getByRole("checkbox", { name: /نشر المشروع/ }).check();
  await page.getByRole("button", { name: "حفظ المشروع", exact: true }).click();
  await expect(page.getByText("مشروع اختبار معزول · منشور")).toBeVisible();
  await page.goto("/en/projects/fixture-project");
  await expect(page.getByRole("heading", { level: 1, name: "Isolated test project", exact: true })).toBeVisible();
  await expect(page.locator("#contact").getByRole("heading", { name: "Register purchase interest in Isolated test project", exact: true })).toBeVisible();
  await page.goto("/admin?section=projects");
  await page.getByText("مشروع اختبار معزول · منشور").click();
  await page.getByRole("checkbox", { name: /نشر المشروع/ }).uncheck();
  await page.getByRole("button", { name: "حفظ المشروع", exact: true }).click();
  await expect(page.getByText("مشروع اختبار معزول · مخفي")).toBeVisible();
  await page.goto("/en/projects");
  await expect(page.getByRole("link", { name: "Isolated test project" })).toHaveCount(0);
});

test("Al Bashayer stays hidden until an admin enables it and can be hidden again",async({page,request})=>{
  test.setTimeout(120000);
  const fixture="http://127.0.0.1:13912";
  expect((await request.post(fixture+"/__fixture/reset")).ok()).toBeTruthy();
  // A previously published catalog record is not sufficient to expose this project.
  expect((await request.post(fixture+"/rest/v1/project_content",{data:{key:"project:al-bashayer",value:{name_ar:"محطة أرامكو – البشاير",name_en:"Aramco Station – Al Bashayer",published:true,masterplan_visible:true,reference_metadata:{source:"station fixture"}}}})).ok()).toBeTruthy();
  await page.goto("/ar/projects");
  await expect(page.locator('main a[href*="al-bashayer"]')).toHaveCount(0);
  await page.goto("/ar/stations/al-bashayer");
  await expect(page.locator("#project-plan")).toHaveCount(0);
  await page.goto("/admin/login");
  await page.locator("[name=email]").fill("admin@example.test");
  await page.locator("[name=password]").fill("local-test-password");
  await page.getByRole("button",{name:"دخول",exact:true}).click();
  await expect(page.getByRole("heading",{name:"نظرة عامة"})).toBeVisible();
  await page.goto("/admin?section=projects");
  const hidden=page.getByText("محطة أرامكو – البشاير · مخفي",{exact:true});
  await hidden.click();
  const form=page.locator("details").filter({has:hidden}).locator("form");
  await expect(form.getByRole("checkbox",{name:"إظهار البشاير في الموقع"})).not.toBeChecked();
  await form.getByRole("checkbox",{name:"إظهار البشاير في الموقع"}).check();
  await form.getByRole("button",{name:"حفظ المشروع",exact:true}).click();
  await expect(page.getByText("محطة أرامكو – البشاير · منشور",{exact:true})).toBeVisible();
  for(const locale of ["ar","en"]){
    await page.goto("/"+locale+"/projects");
    await expect(page.locator('main a[href*="/stations/al-bashayer"]')).toHaveCount(1);
    await page.goto("/"+locale+"/masterplan");
    await expect(page.locator('main a[href*="project=al-bashayer"]')).toHaveCount(1);
    await page.goto("/"+locale+"/gallery");
    await expect(page.locator('main video[src*="albashayer"]')).toHaveCount(2);
    await page.goto("/"+locale+"/stations/al-bashayer");
    await expect(page.locator("#project-plan")).toBeVisible();
    await expect(page.locator("#contact textarea")).toHaveValue(locale==="ar"?/تأجير/:/leasing/);
  }
  expect(await (await page.request.get("/sitemap.xml")).text()).toContain("/ar/stations/al-bashayer");
  await page.goto("/admin?section=projects");
  const visible=page.getByText("محطة أرامكو – البشاير · منشور",{exact:true});
  await visible.click();
  const edit=page.locator("details").filter({has:visible}).locator("form");
  await edit.getByRole("checkbox",{name:"إظهار البشاير في الموقع"}).uncheck();
  await edit.getByRole("button",{name:"حفظ المشروع",exact:true}).click();
  await expect(page.getByText("محطة أرامكو – البشاير · مخفي",{exact:true})).toBeVisible();
  await page.goto("/en/masterplan?project=al-bashayer");
  await expect(page.locator('main a[href*="project=al-bashayer"]')).toHaveCount(0);
  await page.goto("/en/stations/al-bashayer");
  await expect(page.locator("#project-plan")).toHaveCount(0);
  expect(await (await page.request.get("/sitemap.xml")).text()).not.toContain("/stations/al-bashayer");
  const state=await (await request.get(fixture+"/__fixture/state")).json();
  expect(state.project_content.find((r:{key:string})=>r.key==="project:al-bashayer").value).toMatchObject({published:false,portfolio_visible:false,reference_metadata:{source:"station fixture"}});
});
