import {test,expect} from "@playwright/test";
test("compact Doha plot card preserves actions and expandable details",async({browser,request},info)=>{
 test.skip(info.project.name!=="admin-desktop");
 test.setTimeout(180000);
 const base="http://127.0.0.1:13100",fixture="http://127.0.0.1:13912";
 await request.post(fixture+"/__fixture/reset");
 expect((await request.post(fixture+"/__fixture/doha-published")).ok()).toBeTruthy();
 for(const width of [360,390,768,1440]){
 const c=await browser.newContext({viewport:{width,height:844},reducedMotion:"reduce"});
 try{
 await c.route("**/*",r=>[base,fixture].includes(new URL(r.request().url()).origin)?r.continue():r.abort());
 const p=await c.newPage();
 await p.goto(base+"/doha?plot=47",{waitUntil:"domcontentloaded"});
 const dialog=p.locator('dialog[aria-labelledby="doha-plot-details-title"]');
 await expect(dialog).toBeVisible();
 await expect(dialog.getByRole("heading",{name:/47/})).toBeVisible();
 const size=await dialog.boundingBox();expect(size).not.toBeNull();expect(size!.width).toBeLessThanOrEqual(width<640?321:385);expect(size!.height).toBeLessThan(360);
 await expect(dialog.getByText("الحاسبة التقديرية",{exact:true})).toBeHidden();
 await expect(dialog.getByRole("button",{name:"استفسر عن القطعة",exact:true})).toBeVisible();
 await p.screenshot({path:info.outputPath("compact-"+width+".png")});
 await dialog.getByText("تفاصيل وخيارات إضافية",{exact:true}).click();
 await expect(dialog.getByText("الحاسبة التقديرية",{exact:true})).toBeVisible();
 await expect(dialog.getByRole("button",{name:"إزالة من المقارنة"})).toBeVisible();
 await dialog.getByRole("button",{name:"استفسر عن القطعة",exact:true}).click();
 await expect(dialog.locator("article details[open] form[aria-busy]")).toBeVisible();
 await dialog.getByRole("button",{name:"إغلاق تفاصيل القطع"}).click();
 await expect(dialog).toBeHidden();
 console.log(JSON.stringify({width,cardWidth:size!.width,cardHeight:size!.height}));
 }finally{await c.close()}
 }
 await request.post(fixture+"/__fixture/reset");
});