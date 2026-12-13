import { expect, test } from "@playwright/test";
const fixture = "http://127.0.0.1:13912";
test("consented TikTok and Snap leads, declined tracking and sales display", async ({page,request,context},info)=>{
 await request.post(fixture+"/__fixture/reset");
 await request.post(fixture+"/__fixture/sales-workspace");
 const state=async()=>(await request.get(fixture+"/__fixture/state")).json();
 await context.route("**/*",r=>new URL(r.request().url()).origin==="http://127.0.0.1:13100"?r.continue():r.abort());
 try {
  for(const [source,creative,name,phone,consent] of [
   ["tiktok","land","QA TikTok lead","0500000081","snap-tiktok-v1"],
   ["snapchat","opening","QA Snapchat lead","0500000082","snap-tiktok-v1"],
   ["tiktok","time","QA Declined lead","0500000083","no"]
  ]){
   await page.goto("/doha?utm_source="+source+"&utm_medium=paid_social&utm_campaign=doha_launch_dec26&utm_content="+creative+"&ttclid=not-stored");
   await page.evaluate(v=>localStorage.setItem("awaed-analytics-consent",v),consent);
   const form=page.locator("#contact form");
   await form.locator('input[name="name"]').fill(name);
   await form.locator('input[name="phone"]').fill(phone);
   await form.locator('button[type="submit"]').first().click();
   await expect.poll(async()=>(await state()).customer_requests.find((x:{name:string})=>x.name===name)).toBeTruthy();
   const row=(await state()).customer_requests.find((x:{name:string})=>x.name===name);
   if(consent==="no"){expect(row.utm_source??null).toBeNull();}
   else {expect(row).toMatchObject({utm_source:source,utm_medium:"paid_social",utm_campaign:"doha_launch_dec26",utm_content:creative});}
   expect(row.ttclid).toBeUndefined();
  }
  await page.goto("/ar/services?utm_source=snapchat&utm_medium=paid_social&utm_campaign=doha_launch_dec26&utm_content=time");
  await page.evaluate(()=>localStorage.setItem("awaed-analytics-consent","snap-tiktok-v1"));
  const inquiry=page.locator("main form").filter({has:page.locator('textarea[name="message"]')});
  await inquiry.locator('input[name="name"]').fill("QA Snap enquiry");
  await inquiry.locator('input[name="phone"]').fill("0500000084");
  await page.waitForTimeout(1300);
  await inquiry.locator('button[type="submit"]').first().click();
  await expect.poll(async()=>(await state()).inquiries.find((x:{name:string})=>x.name==="QA Snap enquiry")).toMatchObject({utm_source:"snapchat",utm_content:"time"});
  await page.goto("/admin/login");
  await page.locator('[name=email]').fill("admin@example.test");
  await page.locator('[name=password]').fill("synthetic-password");
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/\/admin(?:\?.*)?$/);
  await page.goto("/admin/purchase-interest");
  await expect(page.locator("article").filter({hasText:"QA TikTok lead"})).toContainText("TikTok / paid_social / doha_launch_dec26 / land");
  await expect(page.locator("article").filter({hasText:"QA Snapchat lead"})).toContainText("Snapchat / paid_social / doha_launch_dec26 / opening");
  await page.screenshot({path:info.outputPath("admin-utm.png"),fullPage:true});
  await page.goto("/admin?section=inquiries");
  await expect(page.getByRole("row").filter({hasText:"QA Snap enquiry"})).toContainText("Snapchat / paid_social / doha_launch_dec26 / time");
  const member=(await state()).sales_members.find((m:{email:string})=>m.email==="workspace-sales@example.test");
  for(const name of ["QA TikTok lead","QA Snapchat lead"]){
   const row=(await state()).customer_requests.find((x:{name:string})=>x.name===name);
   const res=await request.patch(fixture+"/rest/v1/customer_requests?id=eq."+row.id,{headers:{Authorization:"Bearer mock-admin"},data:{assigned_to:member.user_id}});
   expect(res.ok()).toBeTruthy();
  }
  await context.clearCookies();
  await page.goto("/admin/login");
  await page.locator('[name=email]').fill("workspace-sales@example.test");
  await page.locator('[name=password]').fill("local-test-password");
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/section=inquiries/);
  await page.goto("/admin/purchase-interest");
  await expect(page.locator("article").filter({hasText:"QA TikTok lead"})).toContainText("TikTok / paid_social / doha_launch_dec26 / land");
  await expect(page.locator("article").filter({hasText:"QA Snapchat lead"})).toContainText("Snapchat / paid_social / doha_launch_dec26 / opening");
  await expect(page.getByText("Unassigned QA lead")).toHaveCount(0);
  await page.screenshot({path:info.outputPath("sales-utm.png"),fullPage:true});
 }finally{await request.post(fixture+"/__fixture/reset");}
});
