import { expect, test, type Page } from "@playwright/test";

type Reveal = { elementId: number; duration: number; delay: number; shift: string; insideProtected: boolean };
type RevealWindow = Window & { revealEvents?: Reveal[] };

async function trackReveals(page: Page) {
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    const events: Reveal[] = [];
    const elementIds = new WeakMap<Element, number>();
    let nextId = 1;
    (window as RevealWindow).revealEvents = events;
    Element.prototype.animate = function (frames, options) {
      const first = Array.isArray(frames) ? frames[0] : undefined;
      if (first?.translate === "0 24px" && typeof options === "object") {
        let elementId = elementIds.get(this);
        if (elementId === undefined) {
          elementId = nextId++;
          elementIds.set(this, elementId);
        }
        events.push({
          elementId,
          duration: Number(options.duration),
          delay: options.delay ?? 0,
          shift: String(first.translate),
          insideProtected: Boolean(this.closest("header, nav, form, dialog, #project-plan, .awaed-map-workspace")),
        });
      }
      return animate.call(this, frames, options);
    };
  });
}

const events = (page: Page) => page.evaluate(() => (window as RevealWindow).revealEvents ?? []);

test("Arabic and English project content reveals once while maps and forms stay still", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await trackReveals(page);
  const locale = info.project.name.includes("mobile") ? "ar" : "en";
  await page.goto(`/${locale}/riwa1`);
  const heading = page.locator("#overview h2");
  await expect(heading).toBeAttached();
  await page.waitForLoadState("load");
  await heading.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "start" }));
  await expect.poll(async () => (await events(page)).length).toBeGreaterThan(0);
  const revealed = await events(page);
  expect(revealed.every(event => event.duration === 900 && event.shift === "0 24px")).toBe(true);
  await page.locator("#interest").evaluate(el => el.scrollIntoView({ behavior: "instant", block: "start" }));
  await expect(page.locator("#interest input[name=name]")).toBeVisible();
  await expect.poll(async () => (await events(page)).length).toBeGreaterThan(revealed.length);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await heading.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "start" }));
  await page.evaluate(() => new Promise<void>(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  ));
  const finalEvents = await events(page);
  expect(new Set(finalEvents.map(event => event.elementId)).size).toBe(finalEvents.length);
  expect(finalEvents.some(event => event.insideProtected)).toBe(false);
});

test("nearby homepage cards stagger within the same viewport", async ({ page }, info) => {
  test.skip(info.project.name.includes("mobile"), "One desktop row tests simultaneous entry");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await trackReveals(page);
  await page.goto("/en");
  await page.waitForLoadState("load");
  await page.locator(".awaed-quick-link").first().evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  await expect.poll(async () => (await events(page)).some(event => event.delay === 75)).toBe(true);
});

test("reduced motion keeps offscreen content visible without reveal animations", async ({ page }) => {
  await trackReveals(page);
  await page.goto("/ar/projects");
  const card = page.locator(".awaed-photo-story").last();
  await card.evaluate(el => el.scrollIntoView({ behavior: "instant" }));
  await expect(card).toHaveCSS("opacity", "1");
  expect(await events(page)).toHaveLength(0);
});

test("server-rendered content stays visible without JavaScript", async ({ browser, baseURL }, info) => {
  test.skip(info.project.name.includes("mobile"), "Server-rendered state is the same in both projects");
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto(new URL("/en/riwa1", baseURL).href);
    const heading = page.locator("#overview h2");
    await expect(heading).toBeVisible();
    await expect(heading).toHaveCSS("opacity", "1");
  } finally {
    await context.close();
  }
});
