import { expect, test } from "@playwright/test";
const fixture="http://127.0.0.1:13912";
test("sales workspace exposes only five sections and protects admin routes",async({page,request},info)=>{
  await request.post(fixture+"/__fixture/reset");
  await request.post(fixture+"/__fixture/sales-workspace");
  try{
    await page.goto("/admin/login");
    await page.locator("[name=email]").fill("workspace-sales@example.test");
    await page.locator("[name=password]").fill("local-test-password");
    await page.getByRole("button",{name:"دخول",exact:true}).click();
    await expect(page).toHaveURL(/section=inquiries/);
    await expect(page.getByRole("heading",{name:"الاستفسارات والعملاء",exact:true})).toBeVisible();
    const menu=page.getByRole("button",{name:"فتح القائمة"});
    if((page.viewportSize()?.width ?? 1280)<1024) { await expect(menu).toBeVisible(); await expect(menu).toBeEnabled(); await menu.click(); await expect(page.locator("#admin-navigation")).toBeVisible(); }
    const nav=page.locator("#admin-navigation");
    await expect(nav.getByRole("link")).toHaveCount(5);
    for(const label of ["الاستفسارات والعملاء","الأراضي والعقارات","عروض الأسعار","رغبات الشراء","الشراكات العقارية"]) await expect(nav.getByRole("link",{name:label,exact:true})).toBeVisible();
    await expect(page.getByRole("link",{name:"تصدير CSV حسب الحالة"})).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
    await page.screenshot({path:info.outputPath("sales-menu.png"),animations:"disabled"});
    await page.goto("/admin?section=settings");
    await expect(page).toHaveURL(/section=inquiries/);
    await page.goto("/admin?section=plots&mode=new");
    await expect(page.getByText("للاطلاع فقط")).toBeVisible();
    await page.screenshot({path:info.outputPath("sales-plots.png"),animations:"disabled"});
    await expect(page.getByRole("link",{name:"إضافة عقار"})).toHaveCount(0);
    await page.goto("/admin/purchase-interest");
    await expect(page.getByText("Assigned QA lead")).toBeVisible();
    await expect(page.getByText("Unassigned QA lead")).toHaveCount(0);
    await expect(page.getByLabel("الموظف المسؤول")).toHaveCount(0);
    await page.goto("/admin/sales");
    await expect(page.getByRole("heading",{name:"عروض الأسعار",exact:true})).toBeVisible();
    await page.goto("/admin/partnerships");
    await expect(page.getByRole("heading",{name:"الشراكات العقارية",exact:true})).toBeVisible();
    await page.goto("/admin/invitations");
    await expect(page).toHaveURL(/error=not-authorized/);
    await request.post(fixture+"/__fixture/sales-workspace-disable");
    await page.goto("/admin?section=inquiries");
    await expect(page).toHaveURL(/error=not-authorized/);
  }finally{await request.post(fixture+"/__fixture/reset");}
});
test("compact Doha dialog remains within mobile and desktop viewport",async({page,request},info)=>{
  await request.post(fixture+"/__fixture/reset");
  await request.post(fixture+"/__fixture/doha-published");
  await page.goto("/doha?plot=25");
  const dialog=page.getByRole("dialog",{name:"تفاصيل القطع",exact:true});
  await expect(dialog).toBeVisible();
  const box=await dialog.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(369);
  expect(box!.height).toBeLessThanOrEqual((page.viewportSize()?.height??900)*.77);
  await expect(dialog.getByText("السعر",{exact:true})).toBeVisible();
  await expect(dialog.getByRole("button",{name:"واتساب",exact:true})).toBeVisible();
  await page.screenshot({path:info.outputPath("compact-doha.png"),animations:"disabled"});
  await dialog.getByRole("button",{name:"إغلاق تفاصيل القطع"}).click();
  await expect(dialog).toBeHidden();
});
