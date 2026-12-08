import {test,expect} from "@playwright/test";
for(const [route,count,label] of [["/en/riwa1",287,"Georeferenced plan"],["/en/riwa2",410,"Georeferenced plan"],["/en/stations/dhahban",21,"Local engineering plan"]] as const){
 test("Unified engineering map "+route,async({page})=>{
  await page.route("https://tiles.openfreemap.org/fonts/**",r=>r.fulfill({body:""}));
  await page.goto(route);
  const plan=page.getByRole("region",{name:"Interactive plan",exact:true});
  const map=plan.getByTestId("unified-plan-map");
  await expect(map).toHaveAttribute("data-map-ready","true",{timeout:30000});
  await expect(map).toHaveAttribute("data-polygon-count",String(count));
  await expect(map).toHaveAttribute("data-plan-mode","engineering");
  await expect(map.getByRole("region",{name:label})).toBeVisible();
  await expect(map.getByRole("button",{name:"Zoom in",exact:true})).toBeVisible();
  await expect(map.getByRole("button",{name:"Full screen",exact:true})).toBeVisible();
  const size=await map.boundingBox(); expect(size!.height).toBeGreaterThanOrEqual(380);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
  await map.getByRole("button",{name:"Full screen",exact:true}).click();
  await expect(map.getByRole("button",{name:"Exit full screen",exact:true})).toHaveAttribute("aria-pressed","true");
  await map.getByRole("button",{name:"Exit full screen",exact:true}).click();
  await expect(map.getByRole("button",{name:"Full screen",exact:true})).toHaveAttribute("aria-pressed","false");
 });
}
test("Dhahban satellite belongs only to its georeferenced site outline",async({page})=>{
 await page.route("https://tiles.openfreemap.org/fonts/**",r=>r.fulfill({body:""}));
 await page.goto("/en/stations/dhahban");
 const plan=page.getByRole("region",{name:"Interactive plan",exact:true});
 await expect(plan.getByTestId("unified-plan-map")).toHaveAttribute("data-map-ready","true",{timeout:30000});
 await expect(plan.getByRole("button",{name:"Satellite",exact:true})).toHaveCount(0);
 await page.getByRole("button",{name:"Station location map"}).click();
 const map=plan.getByTestId("unified-plan-map");
 await expect(map).toHaveAttribute("data-map-ready","true",{timeout:30000});
 await expect(map).toHaveAttribute("data-polygon-count","2");
 await map.getByRole("button",{name:"Satellite",exact:true}).click();
 await expect(map).toHaveAttribute("data-plan-mode","satellite");
 await expect(map.getByText(/Copernicus Sentinel/)).toBeVisible();
 await map.getByRole("button",{name:"Engineering plan",exact:true}).click();
 await expect(map).toHaveAttribute("data-plan-mode","engineering");
});

for (const [w,h] of [[390,844],[768,1024],[1440,900],[1920,1080],[3840,2160]]) test("Unified plan viewport "+w+"x"+h,async({page},info)=>{
 test.skip(info.project.name!=="admin-desktop","Five CSS viewport sizes are measured once in Chromium");
 await page.setViewportSize({width:w,height:h});
 await page.route("https://tiles.openfreemap.org/fonts/**",r=>r.fulfill({body:""}));
 for(const [route,count] of [["/en/riwa1",287],["/en/riwa2",410],["/en/stations/dhahban",21]] as const){
  await page.goto(route);
  const map=page.getByTestId("unified-plan-map");
  await expect(map).toHaveAttribute("data-map-ready","true",{timeout:30000});
  await expect(map).toHaveAttribute("data-polygon-count",String(count));
  const box=await map.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(380);
  await expect(map.getByRole("button",{name:"Zoom in",exact:true})).toBeVisible();
  await expect(map.getByRole("button",{name:"Full screen",exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
 }
});
