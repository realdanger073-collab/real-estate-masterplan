import {test,expect} from "@playwright/test";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {join} from "node:path";
const base="http://127.0.0.1:13100",fixture="http://127.0.0.1:13912";
test("Signature 02: shared public templates and bilingual layout",async({browser,request},testInfo)=>{
 test.skip(testInfo.project.name!=="admin-desktop","Explicit multi-viewport matrix is run once.");
 test.setTimeout(240000);
 const out=process.env.AWAED_SIGNATURE_SCREENSHOTS,axePath=process.env.AWAED_AXE_PATH;
 if(out)await mkdir(out,{recursive:true});
 const axe=axePath?await readFile(axePath,"utf8"):null;
 const results:unknown[]=[];
 await request.post(fixture+"/__fixture/reset");
 await request.post(fixture+"/__fixture/doha-published");
 const routes=out?["/ar","/en","/ar/projects","/en/projects","/ar/properties","/en/properties","/ar/services","/en/services","/ar/about","/en/about","/ar/gallery","/en/gallery","/ar/masterplan","/en/masterplan","/riwa1","/en/riwa1","/riwa2","/en/riwa2","/ar/stations/dhahban","/en/stations/dhahban","/ar/complaints","/en/complaints","/ar/legal/privacy","/en/legal/privacy","/ar/offers","/en/offers","/ar/favorites","/en/favorites"]:["/ar","/en","/ar/projects","/en/projects"];
 for(const route of routes){
  for(const width of [390,1440]){
   const ctx=await browser.newContext({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390,deviceScaleFactor:1,reducedMotion:"reduce"});
   await ctx.route("**/*",r=>[base,fixture].includes(new URL(r.request().url()).origin)?r.continue():r.abort());
   const page=await ctx.newPage();
   try{
    const res=await page.goto(base+route,{waitUntil:"domcontentloaded"});
    expect(res?.status(),route).toBe(200);
    await expect(page.locator("main").first()).toBeVisible();
    const dir=route.startsWith("/en")?"ltr":"rtl";
    expect(await page.evaluate(()=>document.documentElement.dir)).toBe(dir);
    await page.evaluate(()=>document.fonts.ready);
    if(route==="/ar"||route==="/en"){await expect(page.locator("main.signature02-home")).toBeVisible();await expect(page.locator(".lab-masthead-visual img").first()).toBeVisible();}
    const data=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,title:document.title}));
    expect(data.overflow,route+" "+width).toBe(false);
    const name=route.slice(1).replaceAll("/","-")+"-"+width;
    if(out)await page.screenshot({path:join(out,name+"-after.png"),animations:"disabled"});
    let violations:unknown[]|null=null;
    if(axe&&width===390&&["/ar","/en","/ar/services","/en/services","/ar/about","/en/about"].includes(route)){
      try{await page.evaluate(axe);violations=await page.evaluate(async()=>{const a=(window as any).axe;const r=await a.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa"]}});return r.violations.map((v:any)=>({id:v.id,impact:v.impact,nodes:v.nodes.length}));});}catch(e){violations=[{error:String(e).slice(0,180)}];}
    }
    results.push({route,width,...data,violations});
    if(out)await writeFile(join(out,"templates-results.json"),JSON.stringify(results,null,2));
   }finally{await ctx.close();}
  }
 }
 await request.post(fixture+"/__fixture/reset");
});
