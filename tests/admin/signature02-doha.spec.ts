import { test, expect } from "@playwright/test";
import {mkdir} from "node:fs/promises";
import {join} from "node:path";
const out=process.env.AWAED_SIGNATURE_SCREENSHOTS;
const base="http://127.0.0.1:13100";
test("Signature 02: bilingual Doha layout, preserved lead hooks, responsive visual evidence",async({browser,request},testInfo)=>{
 test.skip(testInfo.project.name!=="admin-desktop","Explicit multi-viewport matrix is run once.");
 test.setTimeout(180000);
 if(out)await mkdir(out,{recursive:true});
 await request.post("http://127.0.0.1:13912/__fixture/reset");
 expect((await request.post("http://127.0.0.1:13912/__fixture/doha-published")).ok()).toBe(true);
 for(const route of ["/doha","/en/projects/doha-hills"]){
  for(const width of [390,1440,360]){
   const ctx=await browser.newContext({viewport:{width,height:width<500?844:900},deviceScaleFactor:1,reducedMotion:"reduce",isMobile:width<500,hasTouch:width<500});
   await ctx.route("**/*",r=>{const u=new URL(r.request().url());return [base,"http://127.0.0.1:13912"].includes(u.origin)?r.continue():r.abort()});
   const page=await ctx.newPage();
   try{
    const res=await page.goto(base+route+"?utm_source=tiktok&utm_campaign=test&ttclid=abc",{waitUntil:"domcontentloaded"});
    expect(res?.status()).toBe(200);
    await expect(page.locator("main.signature02-doha")).toBeVisible();
    await expect(page.locator("#project-plan")).toHaveCount(1);
    await expect(page.locator("#overview")).toHaveCount(1);
    await expect(page.locator("#contact form")).toHaveCount(1);
    await expect(page.locator('#contact input[name="name"]')).toHaveAttribute("required","");
    await expect(page.locator('#contact input[name="phone"]')).toHaveAttribute("required","");
    await expect(page.locator('#contact input[name="category"]')).toHaveValue("interest");
    await expect(page.locator('main > header a[href="#project-plan"]')).toHaveCount(1);
    expect(await page.evaluate(()=>Boolean(document.querySelector("#project-plan")!.compareDocumentPosition(document.querySelector("#overview")!)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    await page.evaluate(()=>document.fonts.ready);
    const hero=page.locator("main > header img[data-active=true]").first();
    await expect(hero).toBeVisible();
    await expect.poll(()=>hero.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if(out)await page.screenshot({path:join(out,route.slice(1).replaceAll("/","-")+"-"+width+"-after.png")});
    await page.locator('main > header a[href="#project-plan"]').click();
    await expect(page).toHaveURL(/#project-plan$/);
    await expect(page).toHaveURL(/utm_source=tiktok/);
    await expect(page.locator("#project-plan [role=alert]")).toHaveCount(0);
    await expect(page.locator("#project-plan canvas.maplibregl-canvas").first()).toBeVisible({timeout:20000});
    await expect(page.locator("#project-plan [data-map-ready]").first()).toHaveAttribute("data-map-ready","true",{timeout:30000});
    if(out)await page.screenshot({path:join(out,route.slice(1).replaceAll("/","-")+"-"+width+"-map-after.png")});
    await page.locator("#contact").scrollIntoViewIfNeeded();
    if(out)await page.screenshot({path:join(out,route.slice(1).replaceAll("/","-")+"-"+width+"-form-after.png")});
   } finally {await ctx.close();}
  }
 }
});