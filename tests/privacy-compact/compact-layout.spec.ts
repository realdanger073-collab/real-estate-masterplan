import {test,expect,type Route} from "@playwright/test";
const origin="https://awaed-real-estate-preview.realdanger073.workers.dev";
const local="http://127.0.0.1:13100";
async function localDev(route:Route,u:URL){
  const headers={...route.request().headers()};
  delete headers.host;
  if(headers.origin===u.origin)headers.origin=local;
  const response=await route.fetch({url:local+u.pathname+u.search,headers,maxRedirects:0,timeout:45000});
  const responseHeaders={...response.headers()};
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
for(const locale of ["ar","en"])for(const viewport of [{width:320,height:720},{width:390,height:844},{width:1440,height:900}]){
  test(`tiny privacy ${locale} ${viewport.width}`,async({page},testInfo)=>{
    await page.setViewportSize(viewport);
    await page.goto(origin+"/"+locale);
    const ar=locale==="ar";
    const box=page.getByRole("complementary",{name:ar?"تفضيلات الخصوصية":"Privacy preferences",exact:true});
    await expect(box).toBeVisible();
    const b=(await box.boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x).toBeLessThanOrEqual(16); expect(b.x+b.width).toBeLessThanOrEqual(viewport.width);
    expect(b.width).toBeLessThanOrEqual(180); expect(b.height).toBeLessThanOrEqual(85);
    expect(b.y+b.height).toBeLessThanOrEqual(viewport.height+1);
    const buttons=box.getByRole("button"); await expect(buttons).toHaveCount(2);
    const accept=box.getByRole("button",{name:ar?"قبول الإحصاءات والإعلانات":"Accept analytics and advertising",exact:true});
    const reject=box.getByRole("button",{name:ar?"رفض":"Decline",exact:true});
    await expect(accept).toHaveText(ar?"قبول":"Accept"); await expect(reject).toHaveText(ar?"رفض":"Decline");
    const a=(await accept.boundingBox())!,r=(await reject.boundingBox())!;
    expect(a.height).toBeGreaterThanOrEqual(40); expect(r.height).toBeGreaterThanOrEqual(40); expect(Math.abs(a.y-r.y)).toBeLessThan(2);
    await expect(box.locator("p")).not.toBeVisible();
    await expect(box.locator("summary")).toHaveText(ar?"الإحصاءات والإعلانات":"Analytics & ads");
    await page.screenshot({path:testInfo.outputPath(`privacy-${locale}-${viewport.width}.png`),animations:"disabled"});
    console.log(JSON.stringify({locale,viewport:viewport.width,boxWidth:b.width,boxHeight:b.height,left:b.x,visibleButtons:2}));
    await box.locator("summary").click();
    await expect(box.getByRole("link",{name:ar?"سياسة الخصوصية":"Privacy policy"})).toHaveAttribute("href","/"+locale+"/legal/privacy");
    await expect(box.locator("p")).toBeVisible(); await expect(box).toContainText("90");
    await expect(box.getByRole("button",{name:ar?"الإحصاءات فقط":"Analytics only",exact:true})).toBeVisible();
    await box.locator("summary").click();
    if(ar&&viewport.width===390){
      await reject.click(); await expect.poll(()=>page.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("no");
      await expect(box).toHaveCount(0);
      await page.getByRole("button",{name:"تفضيلات الخصوصية",exact:true}).click();
      await box.locator("summary").click(); await box.getByRole("button",{name:"الإحصاءات فقط",exact:true}).click();
      await expect.poll(()=>page.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("yes");
      await page.getByRole("button",{name:"تفضيلات الخصوصية",exact:true}).click(); await accept.click();
      await expect.poll(()=>page.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("snap-tiktok-v2");
      await expect(page.locator("#awaed-gtm")).toHaveCount(0);
    }
  });
}