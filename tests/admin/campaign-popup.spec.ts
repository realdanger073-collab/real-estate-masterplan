import {expect,test} from "@playwright/test";
const fixture="http://127.0.0.1:13912";
test("campaign opens the actual project before consent and keeps the banner compact",async({page,request,context})=>{
 await request.post(fixture+"/__fixture/reset");await request.post(fixture+"/__fixture/campaign");
 await page.goto("/r/abcdef0123456789");
 await expect(page).toHaveURL(/\/riwa2\?campaign_ref=abcdef0123456789$/);
 const banner=page.getByTestId("campaign-consent-banner");await expect(banner).toBeVisible();
 await expect(page.locator("#interest form")).toBeAttached();
 const box=await banner.boundingBox();const viewport=page.viewportSize();expect(box).not.toBeNull();expect(box!.height).toBeLessThan(viewport!.height/3);expect(box!.width).toBeLessThanOrEqual(viewport!.width);
 expect((await context.cookies()).some(c=>c.name==="awaed_campaign")).toBe(false);
 expect((await (await request.get(fixture+"/__fixture/state")).json()).marketing_visits).toHaveLength(0);
 await banner.screenshot({path:test.info().outputPath("compact-banner.png")});
 await page.getByRole("button",{name:/Continue without tracking/}).click();await expect(page).toHaveURL(/\/riwa2$/);await expect(banner).toHaveCount(0);
 expect((await (await request.get(fixture+"/__fixture/state")).json()).marketing_visits).toHaveLength(0);
 await page.goto("/r/abcdef0123456789");await page.getByRole("button",{name:/Accept & continue/}).click();await expect(page).toHaveURL(/\/riwa2$/);await expect(banner).toHaveCount(0);
 expect((await context.cookies()).find(c=>c.name==="awaed_campaign")?.httpOnly).toBe(true);
 expect((await (await request.get(fixture+"/__fixture/state")).json()).marketing_visits).toHaveLength(1);
});
