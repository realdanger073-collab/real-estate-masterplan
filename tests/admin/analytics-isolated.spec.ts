import { expect, test, type BrowserContext, type Page } from "@playwright/test";

const local = "http://127.0.0.1:13100";
const fixture = "http://127.0.0.1:13912";
const fakeOfficial = "https://awaedreal.sa";
const fakePreview = "https://preview.example.test";

// Every browser request is intercepted. Official-domain URLs only resolve
// through the local fixture, and GTM is a stub, never the real container.
test.use({ serviceWorkers: "block" });
test.beforeEach(async ({ context }) => {
  await context.routeWebSocket("**/*", socket => socket.close());
});

test.afterEach(async ({ context }) => {
  await context.unrouteAll({ behavior: "ignoreErrors" });
});

async function isolated(context: BrowserContext) {
  let gtm = 0;
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin === "https://www.googletagmanager.com" && url.pathname === "/gtm.js") {
      gtm++;
      return route.fulfill({ status: 200, contentType: "application/javascript", body: "/* synthetic GTM stub */" });
    }
    if ([fakeOfficial, fakePreview].includes(url.origin)) {
      const headers = {...route.request().headers()};
      delete headers.host;
      if (headers.origin === url.origin) headers.origin = local;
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
  const googleConsent=page.getByRole("complementary",{name:"Privacy preferences",exact:true});
  await googleConsent.locator("summary").click();
  await expect(googleConsent.getByRole("button",{name:"Analytics only",exact:true})).toBeVisible();
  expect(count()).toBe(0);
  expect(await page.evaluate(()=>sessionStorage.getItem("awaed-approved-campaign"))).toBeNull();
  await googleConsent.getByRole("button",{name:"Analytics only",exact:true}).click();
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
  await page.getByRole("button",{name:"Privacy preferences",exact:true}).click(); await clickAndWaitForReload(page,"Decline");
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("no");
  expect(await page.evaluate(()=>sessionStorage.getItem("awaed-approved-campaign"))).toBeNull();
  await expect(page.locator("#awaed-gtm")).toHaveCount(0);
  expect(count()).toBe(1);
});

test("decline and nonofficial or private paths never initialize GTM",async({context,page})=>{
  const count=await isolated(context);
  await page.goto(fakeOfficial+"/en/about");
  await clickAndWaitForReload(page,"Decline");
  await expect(page.getByRole("button",{name:"Privacy preferences",exact:true})).toBeVisible();
  expect(count()).toBe(0);
  await page.evaluate(()=>localStorage.setItem("awaed-analytics-consent","yes"));
  await page.goto(fakeOfficial+"/admin/login",{waitUntil:"networkidle"});
  await expect(page.locator("#awaed-gtm")).toHaveCount(0);
  await page.goto(fakePreview+"/en/about",{waitUntil:"networkidle"});
  await expect(page.locator("#awaed-gtm")).toHaveCount(0);
  expect(count()).toBe(0);
});


test("a persisted purchase-interest form queues one lead and carries no contact data", async ({ context, page, request }) => {
  await request.post(fixture + "/__fixture/reset");
  await isolated(context);
  await context.addInitScript(() => localStorage.setItem("awaed-analytics-consent", "yes"));
  const campaign = "?utm_source=tiktok&utm_medium=paid_social&utm_campaign=riwa2_marketing";
  await page.goto(fakeOfficial + "/en/about" + campaign);
  await expect.poll(() => events(page, "awaed_page_view")).toHaveLength(1);
  await page.goto(fakeOfficial + "/en/riwa2");
  await expect(page).toHaveURL(fakeOfficial + "/en/riwa2");
  await expect.poll(() => events(page, "awaed_page_view")).toHaveLength(1);
  const form = page.locator("#interest form");
  await form.locator('input[name="name"]').fill("Synthetic lead");
  await form.locator('input[name="phone"]').fill("0500000000");
  await form.getByRole("button", { name: "Register purchase interest" }).click();
  await expect(form.getByRole("button", { name: "Your interest has been registered" })).toBeDisabled();
  const state = await (await request.get(fixture + "/__fixture/state")).json();
  expect(state.customer_requests).toHaveLength(1);
  const leads = await events(page, "awaed_generate_lead");
  expect(leads).toHaveLength(1);
  expect(leads[0].awaed_page_location).toBe(fakeOfficial + "/en/riwa2" + campaign);
  expect(leads[0].awaed_lead_type).toBe("purchase_interest");
  expect(JSON.stringify(leads)).not.toMatch(/Synthetic lead|0500000000/);
});
test("advertising opt-in, analytics-only, and withdrawal",async({context,page})=>{
 const count=await isolated(context);
 const updates=()=>page.evaluate(()=>((window as Window & {dataLayer?:unknown[]}).dataLayer??[]).flatMap(entry=>{const e=entry as ArrayLike<unknown>;return e?.[0]==="consent"&&e?.[1]==="update"?[e[2]]:[];}));
 await page.goto(fakeOfficial+"/en/about");
 await page.getByRole("complementary",{name:"Privacy preferences",exact:true}).locator("summary").click();
 await expect(page.getByRole("button",{name:"Analytics only",exact:true})).toBeVisible();
 expect(count()).toBe(0);
 await page.getByRole("button",{name:"Analytics only",exact:true}).click();
 await expect.poll(count).toBe(1);
 await expect.poll(updates).toContainEqual({analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
 expect(await events(page,"awaed_ads_ready")).toHaveLength(0);
 await page.getByRole("button",{name:"Privacy preferences",exact:true}).click();
 await page.getByRole("button",{name:"Accept analytics and advertising",exact:true}).click();
 await expect.poll(()=>events(page,"awaed_ads_ready")).toHaveLength(1);
 // Official measurement consent does not authorize personalized advertising.
 await expect.poll(updates).toContainEqual({analytics_storage:"granted",ad_storage:"granted",ad_user_data:"granted",ad_personalization:"denied"});
 expect(await page.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("snap-tiktok-v1");
 expect((await updates()).every(update=>(update as {ad_personalization?:string}).ad_personalization==="denied")).toBe(true);
 expect(await events(page,"awaed_page_view")).toHaveLength(1);
 expect(count()).toBe(1);
 await page.getByRole("button",{name:"Privacy preferences",exact:true}).click();
 await page.getByRole("complementary",{name:"Privacy preferences",exact:true}).locator("summary").click();
 await clickAndWaitForReload(page,"Analytics only");
 await expect.poll(count).toBe(2);
 await expect.poll(updates).toContainEqual({analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
 expect(await events(page,"awaed_ads_ready")).toHaveLength(0);
 await page.getByRole("button",{name:"Privacy preferences",exact:true}).click();
 await clickAndWaitForReload(page,"Decline");
 await expect(page.locator("#awaed-gtm")).toHaveCount(0);
 expect(count()).toBe(2);
});


test("partnership conversion follows persistence, without exposing personal data", async ({ context, page, request }) => {
  await request.post(fixture + "/__fixture/reset");
  await isolated(context);
  await context.addInitScript(() => localStorage.setItem("awaed-analytics-consent", "yes"));
  await page.goto(fakeOfficial + "/en/services#partnerships");
  await expect.poll(() => events(page, "awaed_page_view")).toHaveLength(1);
  const form = page.locator("#partnerships form").filter({has:page.locator("input[name=category][value=partnership]")}).first();
  await form.locator("input[name=name]").fill("Synthetic owner");
  await form.locator("input[name=phone]").fill("0500000000");
  await form.locator("input[name=location]").fill("Synthetic land");
  await form.locator("input[name=area]").fill("100");
  await form.getByRole("button",{name:"Submit partnership request"}).click();
  await expect.poll(() => events(page,"awaed_generate_lead")).toHaveLength(1);
  const state=await (await request.get(fixture+"/__fixture/state")).json();
  expect(state.customer_requests).toHaveLength(1);
  const leads=await events(page,"awaed_generate_lead");
  expect(leads[0].awaed_lead_type).toBe("partnership");
  expect(JSON.stringify(leads)).not.toMatch(/Synthetic owner|Synthetic land|0500000000/);
});
