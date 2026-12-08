import { expect, test } from "@playwright/test";

for (const locale of ["ar", "en"] as const) {
  test(`Riwa 1 photo, clean hero and interest journey in ${locale}`, async ({ page }) => {
    const ar = locale === "ar";
    const response = await page.goto(ar ? "/riwa1" : "/en/riwa1");
    expect(response?.ok()).toBeTruthy();
    const hero = page.locator("main > header").first();
    await expect(hero.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(hero.getByText(ar ? "تصوّر مستقبلي توضيحي" : "Illustrative future concept")).toHaveCount(0);
    await expect(page.getByTestId("hero-concept-disclosure")).toHaveCount(0);
    const photo = hero.locator("img").first();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(photo).toHaveAttribute("fetchpriority", "high");
    await hero.getByRole("link", { name: ar ? "سجّل رغبتك بالشراء" : "Register purchase interest" }).click();
    await expect(page).toHaveURL(/#interest$/);
    await expect(page.locator("#interest form")).toBeVisible();
    await expect(page.locator("#interest form input[name=name]")).toHaveAttribute("required", "");
    await expect(page.locator("#interest form input[name=phone]")).toHaveAttribute("required", "");
  });
}

test("the hero remains readable without JavaScript", async ({ browser }) => {
  test.skip(test.info().project.name !== "chromium-desktop", "Same server-rendered content on all viewports");
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto(new URL("/riwa1", test.info().project.use.baseURL).href);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator("main > header img").first()).toBeVisible();
    await page.locator("main a[href='#interest']").first().click();
    await expect(page).toHaveURL(/#interest$/);
    await expect(page.locator("#interest form")).toBeVisible();
  } finally {
    await context.close();
  }
});


test("project marketing imagery uses the same curated future concepts in the catalog and masterplan", async ({page}) => {
  const images = ["/doha-hills/concept-overview.webp", "/gallery/riwa/071.webp", "/gallery/riwa/005.webp", "/gallery/dhahban/001.webp"];
  await page.goto("/ar/projects");
  const covers = page.locator(".awaed-photo-story img");
  await expect(covers).toHaveCount(4);
  for (let i = 0; i < images.length; i++) await expect(covers.nth(i)).toHaveAttribute("src", images[i]);
  await page.goto("/ar/masterplan");
  const thumbnails = page.getByRole("complementary", {name:"المشاريع",exact:true}).locator("img");
  await expect(thumbnails).toHaveCount(4);
  for (let i = 0; i < images.length; i++) await expect(thumbnails.nth(i)).toHaveAttribute("src", images[i]);
  await page.goto("/ar/services");
  await expect(page.locator("main .awaed-editorial-banner img")).toHaveAttribute("src","/doha-hills/concept-overview-mobile.webp");
  await expect(page.locator("main .awaed-editorial-banner figcaption")).toHaveCount(0);
});

for (const locale of ["ar","en"] as const) {
  test(`Doha plan follows image section and clean imagery in ${locale}`, async ({page}) => {
    const ar=locale==="ar";
    await page.goto(ar?"/doha":"/en/projects/doha-hills");
    await expect(page.locator("main .awaed-photo-hero .awaed-media-note")).toHaveCount(0);
    const media=page.locator(".awaed-media-gallery");
    const plan=page.locator("#project-plan");
    await expect(media).toBeVisible();
    await expect(plan).toHaveCount(1);
    expect(await media.evaluate(el=>el.nextElementSibling?.id)).toBe("project-plan");
    if(ar){
      const nav=page.getByRole("navigation",{name:"أقسام المشروع"});
      await expect(nav.getByRole("link",{name:"مشاريع عوايد",exact:true})).toHaveCount(0);
      await expect(nav.locator('a[href="#project-plan"]')).toHaveCount(0);
      await expect(nav.locator('a[href="#contact"]')).toBeVisible();
      await expect(page.getByRole("heading",{name:"حي قباء – شمال جدة",exact:true})).toBeVisible();
      await expect(page.locator("main")).not.toContainText("وفق الإعلان التعريفي المرفق");
    }
    await page.goto(`/${locale}/projects`);
    await expect(page.locator(".awaed-photo-story .awaed-media-note")).toHaveCount(0);
  });
}


test("hero automatically changes images and supports a manual pointer swipe", async ({page}) => {
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/riwa1");
  const hero=page.locator("main > header.awaed-swipe-hero");
  await expect(hero).toHaveAttribute("data-slide-count","3");
  await expect(hero).toHaveAttribute("data-slide","0");
  await page.mouse.move(1,1);
  await expect(hero).toHaveAttribute("data-slide","1",{timeout:12000});
  const box=(await hero.boundingBox())!;
  const y=box.y+Math.min(70,box.height/5);
  await page.mouse.move(box.x+box.width*.8,y);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.2,y,{steps:8});
  await page.mouse.up();
  await expect(hero).toHaveAttribute("data-slide","2");
  await expect(hero.locator('img[data-active="true"]')).toHaveCount(1);
});

test("reduced motion disables automatic hero cycling but keeps manual navigation", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/riwa1");
  const hero=page.locator("main > header.awaed-swipe-hero");
  await expect(hero).toHaveAttribute("data-slide","0");
  await page.waitForTimeout(7000);
  await expect(hero).toHaveAttribute("data-slide","0");
  await hero.focus();
  await hero.press("ArrowLeft");
  await expect(hero).toHaveAttribute("data-slide","1");
});


test("compact home actions preserve the photo and native touch swipes", async ({page, context, isMobile}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/ar");
  const hero = page.locator(".awaed-home-hero header");
  const actions = hero.locator(".awaed-photo-hero__actions--corner");
  await expect(actions).toBeVisible();
  await expect(actions.locator("a")).toHaveCount(2);
  await expect(actions.locator('a[href="/ar/masterplan"]')).toBeVisible();
  await expect(actions.locator('a[href="/ar#contact"]')).toBeVisible();
  const box=(await hero.boundingBox())!;
  const buttons=(await actions.boundingBox())!;
  expect(buttons.y + buttons.height).toBeGreaterThan(box.y+box.height-70);
  expect(buttons.y).toBeGreaterThan(box.y+box.height*.5);
  expect(await actions.locator("a").first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeLessThan(16);
  if(isMobile){
    const client=await context.newCDPSession(page);
    const x=Math.round(box.x+box.width*.8), y=Math.round(box.y+box.height*.25);
    await expect(hero).toHaveAttribute("data-slide","0");
    await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
    for(let i=1;i<=8;i++){
      await client.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:Math.round(x-box.width*.6*i/8),y}]});
      await page.waitForTimeout(35);
    }
    await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await expect(hero).toHaveAttribute("data-slide","1");
    await expect.poll(()=>hero.locator('img[data-active="true"]').evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
    await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:Math.round(box.x+box.width*.2),y}]});
    for(let i=1;i<=8;i++){
      await client.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:Math.round(box.x+box.width*.2+box.width*.6*i/8),y}]});
      await page.waitForTimeout(35);
    }
    await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await expect(hero).toHaveAttribute("data-slide","0");
    await client.detach();
  }
});

test("hero defers hidden photos and retains the visible slide until the next image loads", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  let release: () => void = () => {};
  const hold = new Promise<void>(resolve => { release=resolve; });
  await page.route("**/gallery/riwa/002.webp", async route => { await hold; await route.continue(); });
  try {
    await page.goto("/riwa1");
    const hero=page.locator("main > header.awaed-swipe-hero");
    await expect(hero.locator("img")).toHaveCount(1);
    await expect.poll(()=>hero.locator("img").first().evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
    await hero.focus();
    await hero.press("ArrowLeft");
    await expect(hero.locator("img")).toHaveCount(2);
    await expect(hero).toHaveAttribute("data-slide","0");
    await expect(hero.locator('img[data-active="true"]')).toHaveAttribute("src","/gallery/riwa/071.webp");
    release();
    await expect(hero).toHaveAttribute("data-slide","1");
    await expect.poll(()=>hero.locator('img[data-active="true"]').evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
    await expect(hero.locator('img[src="/gallery/riwa/072.webp"]')).toHaveCount(0);
    await hero.press("ArrowRight");
    await expect(hero).toHaveAttribute("data-slide","0");
  } finally { release(); }
});
