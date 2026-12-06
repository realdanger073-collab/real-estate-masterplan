import { expect, test, type BrowserContext, type Page } from "@playwright/test";

const local = "http://127.0.0.1:13200";
const fakeOfficial = "https://awaedreal.sa";
const fakePreview = "https://preview.example.test";

// Every browser request is intercepted. Official-domain URLs only resolve
// through the local fixture, and GTM is a stub, never the real container.
async function isolated(context: BrowserContext) {
  let gtm = 0;
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin === "https://www.googletagmanager.com" && url.pathname === "/gtm.js") {
      gtm++;
      return route.fulfill({ status: 200, contentType: "application/javascript", body: "/* synthetic GTM stub */" });
    }
    // Campaign API is disabled by default in the browser network harness.
    // Only the dedicated test below installs an explicit in-memory response.
    if(url.pathname==="/api/marketing/event")return route.abort();
    if ([fakeOfficial, fakePreview].includes(url.origin)) {
      const headers = {...route.request().headers()};
      delete headers.host;
      const response = await route.fetch({url:local+url.pathname+url.search,headers,maxRedirects:0,timeout:30000});
      return route.fulfill({response});
    }
    return route.abort();
  });
  return () => gtm;
}
// Wait for the actual reload rather than observing the old document's state.
// All requests stay intercepted, including requests made while the page unloads.
async function clickAndWaitForReload(page:Page, name:string) {
  await Promise.all([
    page.waitForEvent("framenavigated",{predicate:frame=>frame===page.mainFrame()}),
    page.getByRole("button",{name,exact:true}).click(),
  ]);
  await page.waitForLoadState("load");
  await page.waitForLoadState("networkidle");
}
async function events(page:Page, name:string) {
  return page.evaluate((name) => {
    const layer=(window as Window & {dataLayer?:unknown[]}).dataLayer??[];
    return layer.filter((entry):entry is Record<string,unknown>=>!!entry&&typeof entry==="object"&&"event" in entry&&(entry as Record<string,unknown>).event===name);
  },name);
}

test("consent, sanitized UTM, duplicate prevention and contact events",async({context,page})=>{
  const count=await isolated(context);
  await page.goto(fakeOfficial+"/en/about?utm_source=tiktok&utm_medium=paid_social&utm_campaign=awaed_marketing&ref=Ab12Cd34Ef56Gh78&email=synthetic%40example.test#contact");
  const googleConsent=page.locator("aside").filter({hasText:"Allow optional Google Analytics measurement?"});
  await expect(googleConsent.getByRole("button",{name:"Accept",exact:true})).toBeVisible();
  expect(count()).toBe(0);
  await googleConsent.getByRole("button",{name:"Accept",exact:true}).click();
  await expect.poll(count).toBe(1);
  await expect.poll(()=>events(page,"awaed_page_view")).toHaveLength(1);
  const [view]=await events(page,"awaed_page_view");
  expect(view.awaed_page_location).toBe(fakeOfficial+"/en/about?utm_source=tiktok&utm_medium=paid_social&utm_campaign=awaed_marketing");
  expect(JSON.stringify(view)).not.toContain("synthetic");
  expect(JSON.stringify(view)).not.toContain("Ab12Cd34Ef56Gh78");

  await page.evaluate(()=>{
    const url=new URL(location.href);
    url.searchParams.delete("ref");
    history.replaceState(history.state,"",url.pathname+url.search+url.hash);
    for (const [href,id] of [["tel:0500000000","test-phone"],["https://wa.me/966500000000?text=synthetic","test-whatsapp"]]) {
      const a=document.createElement("a");a.href=href;a.id=id;
      a.addEventListener("click",e=>e.preventDefault());document.body.appendChild(a);a.click();
    }
  });
  await expect.poll(()=>events(page,"awaed_phone_click")).toHaveLength(1);
  await expect.poll(()=>events(page,"awaed_whatsapp_click")).toHaveLength(1);
  expect(await events(page,"awaed_page_view")).toHaveLength(1);
  const contacts=[...await events(page,"awaed_phone_click"),...await events(page,"awaed_whatsapp_click")];
  expect(JSON.stringify(contacts)).not.toContain("0500000000");
  expect(JSON.stringify(contacts)).not.toContain("966500000000");
  await clickAndWaitForReload(page,"Analytics preferences");
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("no");
  await expect(page.locator("#awaed-gtm")).toHaveCount(0);
  expect(count()).toBe(1);
});

test("decline and nonofficial or private paths never initialize GTM",async({context,page})=>{
  const count=await isolated(context);
  await page.goto(fakeOfficial+"/en/about");
  await clickAndWaitForReload(page,"Decline");
  await expect(page.getByRole("button",{name:"Analytics preferences",exact:true})).toBeVisible();
  expect(count()).toBe(0);
  await page.evaluate(()=>localStorage.setItem("awaed-analytics-consent","yes"));
  await page.goto(fakeOfficial+"/admin/login",{waitUntil:"networkidle"});
  await expect(page.locator("#awaed-gtm")).toHaveCount(0);
  await page.goto(fakePreview+"/en/about",{waitUntil:"networkidle"});
  await expect(page.locator("#awaed-gtm")).toHaveCount(0);
  expect(count()).toBe(0);
});

test("non-indexable local build and sitemap exclude private URLs",async({request})=>{
  for(const path of ["/ar","/en/about","/en/projects","/admin/login"]){
    const response=await request.get(local+path);
    expect(response.status()).toBe(200);
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
  }
  const robots=await request.get(local+"/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toMatch(/^disallow:\s*\/\s*$/im);
  expect(await robots.text()).not.toMatch(/^sitemap:/im);
  const sitemap=await request.get(local+"/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml=await sitemap.text();
  expect(xml).toContain(local+"/ar");
  expect(xml).toContain(local+"/en");
  expect(xml).not.toMatch(/<loc>[^<]*\/(?:admin|api|invite|r\/)/i);
  const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  expect(locs.length).toBeGreaterThan(10);
  expect(new Set(locs).size).toBe(locs.length);
});

test("consent commands precede initialization and withdrawal applies across open tabs",async({context,page})=>{
  const count=await isolated(context);
  const other=await context.newPage();
  await page.goto(fakeOfficial+"/en/about");
  await other.goto(fakeOfficial+"/en/about");
  await expect(page.getByRole("button",{name:"Accept",exact:true})).toBeVisible();
  await expect(other.getByRole("button",{name:"Accept",exact:true})).toBeVisible();
  expect(count()).toBe(0);
  await page.getByRole("button",{name:"Accept",exact:true}).click();
  await expect.poll(count).toBe(2);
  for(const tab of [page,other]){
    await expect.poll(()=>events(tab,"awaed_page_view")).toHaveLength(1);
    const commands=await tab.evaluate(()=>{
      const layer=(window as Window & {dataLayer?:unknown[]}).dataLayer??[];
      return layer.map(entry=>{
        if(entry&&typeof entry==="object"&&"event" in entry)return (entry as {event:string}).event;
        if(entry&&typeof entry==="object"&&0 in entry&&"length" in entry&&typeof entry.length==="number")return Array.from(entry as ArrayLike<unknown>);
        return null;
      });
    });
    const expectedDenied={analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"};
    expect(commands[0]).toEqual(["consent","default",expectedDenied]);
    expect(commands[1]).toEqual(["consent","update",{...expectedDenied,analytics_storage:"granted"}]);
    expect(commands.indexOf("awaed_analytics_ready")).toBeLessThan(commands.indexOf("awaed_page_view"));
  }
  await Promise.all([
    other.waitForEvent("framenavigated",{predicate:frame=>frame===other.mainFrame()}),
    clickAndWaitForReload(page,"Analytics preferences"),
  ]);
  await other.waitForLoadState("networkidle");
  for(const tab of [page,other]){
    await expect(tab.getByRole("button",{name:"Analytics preferences",exact:true})).toBeVisible();
    await expect(tab.locator("#awaed-gtm")).toHaveCount(0);
    expect(await tab.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("no");
  }
  expect(count()).toBe(2);
  await page.getByRole("button",{name:"Analytics preferences",exact:true}).click();
  await expect(page.getByRole("button",{name:"Accept",exact:true})).toBeVisible();
  expect(count()).toBe(2);
  await page.getByRole("button",{name:"Accept",exact:true}).click();
  await expect.poll(count).toBe(4);
  for(const tab of [page,other]){
    await expect.poll(()=>events(tab,"awaed_page_view")).toHaveLength(1);
    await tab.waitForLoadState("networkidle");
  }
});

test("leaving an opted-in public page through a private link starts a clean document",async({context,page})=>{
  const count=await isolated(context);
  await page.goto(fakeOfficial+"/en/about");
  await page.getByRole("button",{name:"Accept",exact:true}).click();
  await expect.poll(count).toBe(1);
  await expect.poll(()=>events(page,"awaed_page_view")).toHaveLength(1);
  await page.evaluate(()=>{
    // A simulated SPA link attempts to change history unless the guard cancels it.
    const a=document.createElement("a");a.href="/admin/login";a.textContent="Synthetic private navigation";
    a.addEventListener("click",e=>{if(e.defaultPrevented)return;e.preventDefault();history.pushState(history.state,"",a.href);});
    document.body.appendChild(a);
    Object.assign(window,{__publicDocument:true});
  });
  await Promise.all([
    page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname==="/admin/login"),
    page.getByRole("link",{name:"Synthetic private navigation"}).click(),
  ]);
  await page.waitForURL(fakeOfficial+"/admin/login");
  // The URL can match the old document immediately after a history mutation.
  // Wait for the fresh document and its load before checking isolation/teardown.
  await page.waitForFunction(()=>document.readyState==="complete"&&!("__publicDocument" in window));
  await page.waitForLoadState("load");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#awaed-gtm")).toHaveCount(0);
  expect(await page.evaluate(()=>("__publicDocument" in window)||("dataLayer" in window))).toBe(false);
  expect(count()).toBe(1);
  await page.goto(fakeOfficial+"/en/about",{waitUntil:"networkidle"});
  await expect.poll(count).toBe(2);
  await expect.poll(()=>events(page,"awaed_page_view")).toHaveLength(1);
  await page.waitForLoadState("networkidle");
});

test("history-only navigation away from the allowlist reloads and clears GTM",async({context,page})=>{
  const count=await isolated(context);
  await page.goto(fakeOfficial+"/en/about");
  await page.getByRole("button",{name:"Accept",exact:true}).click();
  await expect.poll(count).toBe(1);
  await Promise.all([
    page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname==="/admin/login"),
    page.evaluate(()=>{
      Object.assign(window,{__publicDocument:true});
      history.pushState(null,"","/admin/login");
    }),
  ]);
  await page.waitForURL(fakeOfficial+"/admin/login");
  // The URL can match the old document immediately after a history mutation.
  // Wait for the fresh document and its load before checking isolation/teardown.
  await page.waitForFunction(()=>document.readyState==="complete"&&!("__publicDocument" in window));
  await page.waitForLoadState("load");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#awaed-gtm")).toHaveCount(0);
  expect(await page.evaluate(()=>("__publicDocument" in window)||("dataLayer" in window))).toBe(false);
  expect(count()).toBe(1);
});

test("campaign consent sync and late visit success cannot restore a revoked attribution cookie",async({context,page})=>{
  const count=await isolated(context);
  const requests:string[]=[];
  let releaseVisit!:()=>void;
  const pending=new Promise<void>(resolve=>{releaseVisit=resolve;});
  await context.route(fakeOfficial+"/api/marketing/event",async route=>{
    const body=route.request().postDataJSON() as {kind:string};
    requests.push(body.kind);
    if(body.kind==="visit"){
      await pending;
      return route.fulfill({json:{ok:true},headers:{"set-cookie":"awaed_campaign=synthetic-delayed; Path=/; Secure; HttpOnly; SameSite=Lax"}});
    }
    if(body.kind==="revoke"){
      return route.fulfill({json:{ok:true},headers:{"set-cookie":"awaed_campaign=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax"}});
    }
    return route.fulfill({status:400,json:{ok:false}});
  });
  try{
    await page.goto(fakeOfficial+"/en/about?ref=Ab12Cd34Ef56Gh78");
    const campaign=page.locator("aside").filter({hasText:"Allow Awaed to measure visits and requests from this campaign?"});
    await expect(campaign.getByRole("button",{name:"Accept",exact:true})).toBeVisible();
    expect(requests).toEqual([]);
    await campaign.getByRole("button",{name:"Accept",exact:true}).click();
    await expect.poll(()=>requests.filter(k=>k==="visit").length).toBe(1);
    const other=await context.newPage();
    await other.goto(fakeOfficial+"/en/about");
    await other.getByRole("button",{name:"Disable campaign analytics",exact:true}).click();
    await expect(page.getByRole("button",{name:"Enable campaign analytics",exact:true})).toBeVisible();
    await expect.poll(()=>requests.filter(k=>k==="revoke").length).toBeGreaterThanOrEqual(1);
    await expect.poll(()=>new URL(page.url()).searchParams.has("ref")).toBe(false);
    const before=requests.filter(k=>k==="revoke").length;
    releaseVisit();
    // The delayed response installs a cookie. The originating tab must
    // issue a subsequent revoke even though its old visit was invalidated.
    await expect.poll(()=>requests.filter(k=>k==="revoke").length).toBeGreaterThan(before);
    await expect.poll(async()=>(await context.cookies(fakeOfficial)).some(c=>c.name==="awaed_campaign")).toBe(false);
    for(const tab of [page,other]){
      expect(await tab.evaluate(()=>localStorage.getItem("awaed-campaign-consent"))).toBe("no");
      await tab.waitForLoadState("networkidle");
    }
    expect(requests.filter(k=>k==="visit")).toHaveLength(1);
    expect(count()).toBe(0);
  }finally{releaseVisit();}
});
