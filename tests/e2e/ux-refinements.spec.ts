import {test,expect} from "@playwright/test";
for(const locale of ["ar","en"] as const){
 test("Current navigation and gallery viewer "+locale,async({page,isMobile})=>{
  test.setTimeout(90000);
  const ar=locale==="ar";
  await page.goto("/"+locale+"/riwa1",{waitUntil:"domcontentloaded"});
  if(isMobile)await page.locator(".awaed-site-header details > summary").click();
  const header=page.locator(".awaed-site-header");
  await expect(header.locator("nav:visible a[aria-current=location]")).toHaveCount(1);
  await expect(header.locator("nav:visible a[aria-current=location]")).toHaveAttribute("href","/"+locale+"/projects");
  await page.goto("/"+locale+"/gallery",{waitUntil:"domcontentloaded"});
  await expect(page.locator("main [role=status]")).toContainText(ar?"صورة":"photos");
  const first=page.getByTestId("gallery-images").getByRole("button").first();
  await expect(first).toBeEnabled({timeout:30000});
  await first.click();
  const dialog=page.getByRole("dialog",{name:ar?"عرض الصورة":"Image viewer"});
  await expect(dialog).toBeVisible();
  const initial=await dialog.locator("img").getAttribute("src");
  await dialog.press(ar?"ArrowLeft":"ArrowRight");
  await expect(dialog.locator("img")).not.toHaveAttribute("src",initial!);
  if(isMobile){
   const image=dialog.locator("img");
   const before=await image.getAttribute("src");
   await image.evaluate((el,ar)=>{
    const t=(x:number)=>new Touch({identifier:1,target:el,clientX:x,clientY:140});
    el.dispatchEvent(new TouchEvent("touchstart",{bubbles:true,touches:[t(ar?90:240)]}));
    el.dispatchEvent(new TouchEvent("touchend",{bubbles:true,changedTouches:[t(ar?240:90)]}));
   },ar);
   await expect(image).not.toHaveAttribute("src",before!);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(first).toBeFocused();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
 });
}
