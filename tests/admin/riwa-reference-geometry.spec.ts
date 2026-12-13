import { test, expect } from "@playwright/test";
const fixture="http://127.0.0.1:13912";
for (const [project,count] of [[1,278],[2,404]] as const) {
 test("CAD plots and interest for Riwa "+project, async ({page,request})=>{
  await request.post(fixture+"/__fixture/reset");
  for(const route of ["/en/riwa"+project,"/en/masterplan?project=riwa-"+project]){
   await page.goto(route);
   const plan=page.getByRole("region",{name:"Interactive plan",exact:true});
   await expect(plan).toBeVisible();
   if(!(await plan.getByRole("combobox",{name:"Feature type"}).isVisible())) await plan.locator("summary").filter({hasText:"Search and filters"}).click(); await plan.getByRole("combobox",{name:"Feature type"}).selectOption("plot");
   await expect(plan.getByTestId("unified-plan-map")).toHaveAttribute("data-matched-count",String(count));
   await plan.getByRole("searchbox").fill("plot "+count);
   await plan.getByRole("button",{name:new RegExp("plot "+count+"$","i")}).last().click();
   const dialog=plan.getByRole("dialog");
   await expect(dialog.getByText("Area on source plan")).toBeVisible();
   await expect(dialog.locator("details")).not.toHaveAttribute("open","");
   await dialog.getByText("Additional details",{exact:true}).click();
   await expect(dialog.getByText(/Street width:/)).toBeVisible();
   await expect(dialog.getByText(/frontage lengths:/)).toBeVisible();
   await expect(dialog.getByText(/Block \d+;/)).toBeVisible();
   await expect(dialog.getByText(/valuation|sale price/i)).toHaveCount(0);
   await dialog.getByRole("button",{name:"Register interest in this feature"}).click();
   await dialog.getByLabel("Your name").fill("CAD fixture test");
   await dialog.getByLabel("Mobile number").fill("0500000123");
   await expect(dialog.getByLabel("Request message")).toHaveValue(new RegExp("plot "+count+".*Block","i"));
   await dialog.getByRole("button",{name:"Register purchase interest",exact:true}).click();
   await expect(dialog.getByRole("button",{name:"Your interest has been registered"})).toBeVisible();
  }
  const state=await(await request.get(fixture+"/__fixture/state")).json();
  expect(state.customer_requests).toEqual(expect.arrayContaining([expect.objectContaining({project:"riwa-"+project,category:"interest",plot_id:null,notes:expect.stringMatching(new RegExp("plot "+count+".*Block","i"))})]));
 });
}

for (const project of [1,2]) test("Georeferenced engineering map is default for Riwa "+project,async({page})=>{
 await page.route("https://tiles.openfreemap.org/fonts/**",route=>route.fulfill({body:""}));
 await page.goto("/en/riwa"+project);
 const plan=page.getByRole("region",{name:"Interactive plan",exact:true});
 const map=plan.getByTestId("unified-plan-map");
 await expect(map).toHaveAttribute("data-map-ready","true",{timeout:30000});
 await expect(map).toHaveAttribute("data-plan-mode","engineering");
 await expect(plan.getByRole("region",{name:"Georeferenced plan"}).locator("canvas.maplibregl-canvas")).toBeVisible();
 const satellite=map.getByRole("button",{name:"Satellite",exact:true});
 await expect(satellite).toBeVisible();
 const loaded=page.waitForResponse(res=>res.url().endsWith("/plan-sentinel-riwa.webp")&&res.ok());
 await satellite.click();
 await loaded;
 await expect(map).toHaveAttribute("data-plan-mode","satellite");
 await expect(map.getByText(/Copernicus Sentinel/)).toBeVisible();
 await map.getByRole("button",{name:"Engineering plan",exact:true}).click();
 await expect(map).toHaveAttribute("data-plan-mode","engineering");
 await expect(map.getByRole("button",{name:"Zoom in",exact:true})).toBeVisible();
 await expect(map.getByRole("button",{name:"Full screen",exact:true})).toBeVisible();
 await expect(plan.getByRole("button",{name:"Browse plan features"})).toBeHidden();
 await plan.locator("summary").filter({hasText:"Search and filters"}).click();
 await expect(plan.getByRole("button",{name:"Browse plan features"})).toBeVisible();
 if(!(await plan.getByRole("combobox",{name:"Feature type"}).isVisible())) await plan.locator("summary").filter({hasText:"Search and filters"}).click(); await plan.getByRole("combobox",{name:"Feature type"}).selectOption("plot");
 await expect(map).toHaveAttribute("data-matched-count",String(project===1?278:404));
});

for(const [project,count] of [[1,9],[2,6]] as const)test("Named KML facilities for Riwa "+project,async({page})=>{await page.goto("/en/riwa"+project);const plan=page.getByRole("region",{name:"Interactive plan",exact:true});if(!(await plan.getByRole("combobox",{name:"Feature type"}).isVisible())) await plan.locator("summary").filter({hasText:"Search and filters"}).click(); await plan.getByRole("combobox",{name:"Feature type"}).selectOption("facility");await expect(plan.getByTestId("unified-plan-map")).toHaveAttribute("data-matched-count",String(count));await plan.getByRole("button",{name:"Mosque",exact:true}).first().click();await expect(plan.getByRole("dialog").getByText("Area on source plan")).toBeVisible();await plan.getByRole("dialog").getByText("Additional details",{exact:true}).click();await expect(plan.getByRole("dialog").getByText("Source KML facility layer")).toBeVisible();});

for(const [project,count,plots] of [[1,19,278],[2,36,404]] as const)test("Optional screened sidewalk layer for Riwa "+project,async({page})=>{
 await page.goto("/en/riwa"+project);
 const plan=page.getByRole("region",{name:"Interactive plan",exact:true});
 const toggle=plan.getByRole("button",{name:"Reference sidewalk layer"});
 await expect(toggle).toHaveAttribute("aria-pressed","false");
 await expect(plan.getByTestId("unified-plan-map")).toHaveAttribute("data-sidewalk-count","0");
 await toggle.click();
 await expect(plan.getByTestId("unified-plan-map")).toHaveAttribute("data-sidewalk-count",String(count));
 await expect(plan.getByText(/not approved boundaries or road routes/)).toBeVisible();
 if(!(await plan.getByRole("combobox",{name:"Feature type"}).isVisible())) await plan.locator("summary").filter({hasText:"Search and filters"}).click(); await plan.getByRole("combobox",{name:"Feature type"}).selectOption("plot");
 await expect(plan.getByTestId("unified-plan-map")).toHaveAttribute("data-matched-count",String(plots));
 await toggle.click();await expect(plan.getByTestId("unified-plan-map")).toHaveAttribute("data-sidewalk-count","0");
});
