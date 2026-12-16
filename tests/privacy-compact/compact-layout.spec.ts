import {test,expect,type Route} from "@playwright/test";
const origin="https://awaed-real-estate-preview.realdanger073.workers.dev";
const local="http://127.0.0.1:13100";
async function localDev(route:Route,u:URL){
  const headers={...route.request().headers()};
  delete headers.host;
  if(headers.origin===u.origin)headers.origin=local;
  const response=await route.fetch({url:local+u.pathname+u.search,headers,maxRedirects:0,timeout:45000});
  const responseHeaders={...response.headers()};
  // Next dev requires eval; only the intercepted loopback response is adapted.
  for(const key of ["content-security-policy","content-security-policy-report-only"]){
    if(responseHeaders[key])responseHeaders[key]=responseHeaders[key].replace(/script-src /,"script-src 'unsafe-eval' ");
  }
  return route.fulfill({response,headers:responseHeaders});
}
test.beforeEach(async({context})=>{
  await context.routeWebSocket("**/*",ws=>ws.close());
  await context.route("**/*",route=>{const u=new URL(route.request().url());return u.origin===origin?localDev(route,u):route.abort();});
});
test.afterEach(async({context})=>{await context.unrouteAll({behavior:"ignoreErrors"});});
for(const locale of ["ar","en"])for(const viewport of [{width:360,height:800},{width:1440,height:900}]){
  test(`compact privacy ${locale} ${viewport.width}`,async({page},testInfo)=>{
    await page.setViewportSize(viewport);
    await page.goto(origin+"/"+locale);
    const ar=locale==="ar";
    const box=page.getByRole("complementary",{name:ar?"تفضيلات الخصوصية":"Privacy preferences",exact:true});
    await expect(box).toBeVisible();
    const bounds=(await box.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0); expect(bounds.x+bounds.width).toBeLessThanOrEqual(viewport.width+1);
    expect(bounds.y).toBeGreaterThanOrEqual(0); expect(bounds.y+bounds.height).toBeLessThanOrEqual(viewport.height+1);
    expect(bounds.height).toBeLessThanOrEqual(viewport.width===360?220:195);
    const buttons=box.getByRole("button"); await expect(buttons).toHaveCount(3);
    const rects=await Promise.all([0,1,2].map(i=>buttons.nth(i).boundingBox()));
    for(const item of rects){expect(item).not.toBeNull();expect(item!.height).toBeGreaterThanOrEqual(40);expect(item!.x).toBeGreaterThanOrEqual(bounds.x);expect(item!.x+item!.width).toBeLessThanOrEqual(bounds.x+bounds.width+1);}
    expect(Math.max(...rects.map(x=>x!.y))-Math.min(...rects.map(x=>x!.y))).toBeLessThan(2);
    await expect(box.getByRole("link",{name:ar?"سياسة الخصوصية":"Privacy policy"})).toHaveAttribute("href","/"+locale+"/legal/privacy");
    await expect(box).toContainText("90");
    await page.screenshot({path:testInfo.outputPath(`privacy-${locale}-${viewport.width}.png`),animations:"disabled"});
    console.log(JSON.stringify({locale,viewport:viewport.width,boxWidth:bounds.width,boxHeight:bounds.height}));
    if(ar&&viewport.width===360){
      await box.getByRole("button",{name:"رفض الكل"}).click();
      await expect.poll(()=>page.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("no");
      await expect(box).toHaveCount(0);
      await page.getByRole("button",{name:"تفضيلات الخصوصية",exact:true}).click();
      await box.getByRole("button",{name:"الإحصاءات فقط"}).click();
      await expect.poll(()=>page.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("yes");
      await page.getByRole("button",{name:"تفضيلات الخصوصية",exact:true}).click();
      await box.getByRole("button",{name:"الإحصاءات والإعلانات"}).click();
      await expect.poll(()=>page.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("snap-tiktok-v2");
      await expect(page.locator("#awaed-gtm")).toHaveCount(0);
    }
  });
}