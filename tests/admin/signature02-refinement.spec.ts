import {test,expect} from "@playwright/test";
const base="http://127.0.0.1:13100",fixture="http://127.0.0.1:13912";
test("accessible links preserve their visible labels and paid query; Doha map waits for meaningful visibility",async({browser,request},info)=>{
 test.skip(info.project.name!=="admin-desktop","Explicit viewport and language matrix.");
 test.setTimeout(120000);
 await request.post(fixture+"/__fixture/reset");
 expect((await request.post(fixture+"/__fixture/doha-published")).ok()).toBeTruthy();
 const context=await browser.newContext({viewport:{width:390,height:720},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:"reduce"});
 try{
 await context.route("**/*",r=>[base,fixture].includes(new URL(r.request().url()).origin)?r.continue():r.abort());
 const page=await context.newPage();
 for(const [route,language,caption] of [["/ar","English","تفاصيل المشروع"],["/en","العربية","Project details"]]){
  await page.goto(base+route+"?utm_source=tiktok&utm_campaign=test&ttclid=abc");
  const link=page.locator("header a[hreflang]").first();
  await expect(link).toHaveAccessibleName(new RegExp(language));
  await expect(link).toHaveAttribute("href",/utm_source=tiktok/);
  await expect(page.locator(".lab-masthead-visual")).toHaveAccessibleName(new RegExp(caption));
 }
 await page.goto(base+"/doha");
 await expect(page.locator("main.signature02-doha")).toBeVisible();
 await page.evaluate(()=>document.fonts.ready);
 // The first fold is reserved; the map must still load automatically when the visitor reaches it.
 await expect(page.locator("#project-plan canvas.maplibregl-canvas")).toHaveCount(0);
 await page.locator('main > header a[href="#project-plan"]').click();
 await expect(page.locator("#project-plan [data-map-ready]").first()).toHaveAttribute("data-map-ready","true",{timeout:30000});
 await expect(page.locator("#project-plan canvas.maplibregl-canvas")).toBeVisible();
 }finally{await context.close();await request.post(fixture+"/__fixture/reset");}
});