import { test, expect } from "@playwright/test";
const sizes = [[320,568],[390,844],[768,1024],[1024,768],[1366,768],[1600,900],[1920,1080],[2560,1440],[3440,1440],[3840,2160]];
test("public grid, responsive logos, header and footer remain aligned in RTL and LTR", async ({page}, info) => {
  test.skip(info.project.name !== "admin-desktop", "All screen sizes are exercised in the desktop project");
  test.setTimeout(480000);
  for (const route of ["/ar","/en"]) {
    let previousLogo = 0;
    expect((await page.goto(route,{waitUntil:"domcontentloaded"}))?.ok(),route).toBeTruthy();
    await page.evaluate(()=>document.fonts.ready);
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      await expect(page.locator(".awaed-home-featured .lab-masthead-visual")).toHaveAttribute("href",route==="/ar"?"/doha":"/en/projects/doha-hills");
      await expect(page.locator(".lab-project-grid .lab-project-card").first().locator("a")).toHaveAttribute("href",route==="/ar"?"/doha":"/en/projects/doha-hills");
      expect(await page.locator(".lab-project-grid .lab-project-card").count()).toBeGreaterThanOrEqual(4);
      const metrics=await page.evaluate(()=>{
        const rect=(s:string)=>document.querySelector(s)!.getBoundingClientRect();
        const inner=rect(".awaed-header-inner"), logo=rect(".awaed-header-logo"), footer=rect(".lab-footer-grid"), footerLogo=rect(".awaed-footer-logo"), policies=rect(".awaed-footer-policies"), bottom=rect(".awaed-footer-bottom"), projects=rect(".lab-projects"), hero=rect(".lab-masthead");
        const featured=rect(".awaed-home-featured");
        const nav=document.querySelector(".lab-main-nav") as HTMLElement;
        const actions=rect(".awaed-header-actions");
        const children=[...document.querySelector(".lab-footer-grid")!.children].map(el=>el.getBoundingClientRect());
        return {stacked:featured.top>=hero.bottom-1 && projects.top>=featured.bottom-1,featuredWidth:featured.width,width:inner.width,footerWidth:footer.width,projectsWidth:projects.width,heroWidth:hero.width,policiesWidth:policies.width,bottomWidth:bottom.width,logo:logo.height,footerLogo:footerLogo.height,doc:document.documentElement.scrollWidth,view:document.documentElement.clientWidth,navOverflow:nav.clientWidth>0 && nav.scrollWidth>nav.clientWidth+2,headerOverlap:nav.clientWidth>0 && (nav.getBoundingClientRect().right>actions.left && nav.getBoundingClientRect().left<actions.right),footerOverflow:children.some(r=>r.left<footer.left-1||r.right>footer.right+1)};
      });
      expect(metrics.doc,route).toBeLessThanOrEqual(metrics.view+2);
      for(const value of [metrics.footerWidth,metrics.projectsWidth,metrics.heroWidth,metrics.featuredWidth,metrics.policiesWidth,metrics.bottomWidth])expect(Math.abs(value-metrics.width),route).toBeLessThanOrEqual(2);
      expect(metrics.stacked,route).toBe(true);
      expect(metrics.navOverflow,route).toBe(false);
      expect(metrics.headerOverlap,route).toBe(false);
      expect(metrics.footerOverflow,route).toBe(false);
      expect(metrics.logo).toBeGreaterThanOrEqual(66);
      expect(metrics.footerLogo).toBeGreaterThanOrEqual(84);
      expect(metrics.logo+0.5).toBeGreaterThanOrEqual(previousLogo);
      previousLogo=metrics.logo;
      console.log(JSON.stringify({route,viewportWidth:width,...metrics}));
      if(route==="/ar")await page.screenshot({path:info.outputPath("home-"+width+".png"),fullPage:true,animations:"disabled",scale:"css"});
    }
  }
});
test("shared public header and footer on internal pages",async({page},info)=>{
  test.skip(info.project.name!=="admin-desktop");
  test.setTimeout(480000);
  for(const width of [390,1024,1920]){
    await page.setViewportSize({width,height:900});
    for(const route of ["/ar/projects","/en/services","/ar/about","/ar/gallery","/ar/properties","/doha","/riwa1","/riwa2","/ar/legal/privacy"]){
      expect((await page.goto(route,{waitUntil:"domcontentloaded"}))?.ok(),route).toBeTruthy();
      await expect(page.locator(".awaed-header-logo")).toBeVisible();
      await expect(page.locator(".awaed-footer-logo")).toBeVisible();
      const m=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,header:document.querySelector(".awaed-header-inner")!.getBoundingClientRect().width,footer:document.querySelector(".lab-footer-grid")!.getBoundingClientRect().width}));
      expect(m.scroll,route).toBeLessThanOrEqual(m.width+2);
      expect(Math.abs(m.header-m.footer),route).toBeLessThanOrEqual(2);
      console.log(JSON.stringify({route,width,header:m.header,footer:m.footer}));
    }
  }
});
