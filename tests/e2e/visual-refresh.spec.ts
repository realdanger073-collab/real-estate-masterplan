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

test("the hero remains readable without JavaScript", async ({ browser, baseURL, isMobile, hasTouch, viewport }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, isMobile, hasTouch, viewport: isMobile ? viewport : { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto(new URL("/riwa1", baseURL).href);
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
  const covers = page.locator(".lab-catalog-feature-image img,.lab-catalog-grid article img");
  await expect(covers).toHaveCount(4);
  for (let i = 0; i < images.length; i++) await expect(covers.nth(i)).toHaveAttribute("src", images[i]);
  await page.goto("/ar/masterplan");
  await expect(page).toHaveURL(/\/ar\/masterplan$/);
  await expect(page.locator("main aside a img")).toHaveCount(4);
  for (let i = 0; i < images.length; i++) {
    await expect(page.locator("main aside a img").nth(i)).toHaveAttribute("src", images[i]);
  }
  await page.goto("/ar/services");
  await expect(page.locator(".lab-expertise-card")).toHaveCount(6);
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
    expect(await plan.evaluate(el=>Boolean(el.compareDocumentPosition(document.querySelector(".awaed-media-gallery")!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    if(ar){
      const nav=page.getByRole("navigation",{name:"أقسام المشروع"});
      await expect(nav.getByRole("link",{name:"مشاريع عوايد",exact:true})).toHaveCount(0);
      await expect(nav.locator('a[href="#project-plan"]')).toBeVisible();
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


test("editorial home has four sections and routes to the dedicated contact page", async ({page}) => {
  await page.goto("/ar");
  await expect(page.locator("main[data-design-revision=editorial-07] > section")).toHaveCount(4);
  await expect(page.locator(".lab-masthead-visual img")).toBeVisible();
  const headline = page.locator(".lab-masthead h1");
  await expect(headline).toHaveCSS("color", "rgb(247, 206, 28)");
  expect(await headline.evaluate(async element => {
    await document.fonts.ready;
    const text = document.createRange();
    text.selectNodeContents(element);
    return new Set(Array.from(text.getClientRects(), rect => rect.top)).size;
  })).toBe(1);
  await expect(page.locator("#projects h3").filter({ hasText: "الدوحة هيلز" })).toBeVisible();
  await expect(page.locator(".lab-masthead-actions a[href='#projects']")).toBeVisible();
  await page.locator(".lab-masthead-actions a[href='/ar/about#contact']").click();
  await expect(page.locator("#contact form")).toBeVisible();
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
