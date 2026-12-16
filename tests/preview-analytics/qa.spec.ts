import {test,expect,type Page,type Route} from "@playwright/test";
const origin="https://awaed-real-estate-preview.realdanger073.workers.dev";
const official="https://awaedreal.sa";
const local="http://127.0.0.1:13100";
const sessionKey="awaed-preview-tracking-qa";
test.afterEach(async ({context})=>{await context.unrouteAll({behavior:"ignoreErrors"});});
test.beforeEach(async ({context})=>{await context.routeWebSocket("**/*",ws=>ws.close());});
// Next dev emits eval-based bundles. Adapt only intercepted loopback responses;
// never weaken the deployed CSP or disable the browser's CSP enforcement.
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
async function layer(page:Page,event:string){
  return page.evaluate(event=>((window as Window&{dataLayer?:Record<string,unknown>[]}).dataLayer??[]).filter(e=>e.event===event),event);
}
test("normal visitors and unapproved origins never load the QA container",async({context,page})=>{
  const ids:string[]=[];
  await context.route("**/*",async route=>{
    const u=new URL(route.request().url());
    if(u.origin==="https://www.googletagmanager.com"){ids.push(u.searchParams.get("id")??"");return route.fulfill({body:"",contentType:"application/javascript"})}
    if([origin,official].includes(u.origin))return localDev(route,u);
    return route.abort();
  });
  await page.goto(origin+"/en/about");await page.waitForLoadState("networkidle");
  await expect(page.getByRole("button",{name:"Accept analytics and advertising",exact:true})).toHaveCount(0);
  await context.addInitScript(key=>sessionStorage.setItem(key,"1"),sessionKey);
  await page.goto(official+"/en/about");await page.waitForLoadState("networkidle");
  await expect(page.getByRole("button",{name:"Accept analytics and advertising",exact:true})).toHaveCount(0);
  await page.goto(origin+"/en/about?email=synthetic%40example.test");await page.waitForLoadState("networkidle");
  await expect(page.getByRole("button",{name:"Accept analytics and advertising",exact:true})).toHaveCount(0);
  expect(ids).toEqual([]);
});
test("explicit QA session loads only test GTM after consent, queues contacts once and withdraws",async({context,page})=>{
  const ids:string[]=[];
  await context.addInitScript(key=>sessionStorage.setItem(key,"1"),sessionKey);
  await context.route("**/*",async route=>{
    const u=new URL(route.request().url());
    if(u.origin==="https://www.googletagmanager.com"){ids.push(u.searchParams.get("id")??"");return route.fulfill({body:"",contentType:"application/javascript"})}
    if(u.origin===origin)return localDev(route,u);
    return route.abort();
  });
  await page.goto(origin+"/en/about");
  await page.getByRole("complementary",{name:"Privacy preferences",exact:true}).locator("summary").click();
  await expect(page.getByRole("button",{name:"Analytics only",exact:true})).toBeVisible();
  expect(ids).toEqual([]);
  await page.getByRole("button",{name:"Analytics only",exact:true}).click();
  await expect.poll(()=>ids).toEqual(["GTM-TPVF7CTZ"]);
  await expect.poll(()=>layer(page,"awaed_page_view")).toHaveLength(1);
  expect(await layer(page,"awaed_ads_ready")).toHaveLength(0);
  await page.getByRole("button",{name:"Privacy preferences",exact:true}).click();
  await page.getByRole("button",{name:"Accept analytics and advertising",exact:true}).click();
  await expect.poll(()=>layer(page,"awaed_ads_ready")).toHaveLength(1);
  await page.evaluate(()=>{for(const href of ["tel:0500000000","https://wa.me/966500000000?text=synthetic"]){const a=document.createElement("a");a.href=href;a.addEventListener("click",e=>e.preventDefault());document.body.appendChild(a);a.click()}});
  await expect.poll(()=>layer(page,"awaed_phone_click")).toHaveLength(1);
  await expect.poll(()=>layer(page,"awaed_whatsapp_click")).toHaveLength(1);
  expect(JSON.stringify(await layer(page,"awaed_whatsapp_click"))).not.toContain("966500000000");
  expect(await layer(page,"awaed_page_view")).toHaveLength(1);
  await page.getByRole("button",{name:"Privacy preferences",exact:true}).click();
  await Promise.all([page.waitForEvent("framenavigated",{predicate:f=>f===page.mainFrame()}),page.getByRole("button",{name:"Decline",exact:true}).click()]);
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#awaed-gtm")).toHaveCount(0);
  expect(ids).toEqual(["GTM-TPVF7CTZ"]);
});
