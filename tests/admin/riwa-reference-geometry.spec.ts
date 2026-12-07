import { test, expect } from "@playwright/test";
const fixture="http://127.0.0.1:13912";
for (const [project,count] of [[1,278],[2,404]] as const) {
 test("CAD plots and interest for Riwa "+project, async ({page,request})=>{
  await request.post(fixture+"/__fixture/reset");
  for(const route of ["/en/riwa"+project,"/en/masterplan?project=riwa-"+project]){
   await page.goto(route);
   const plan=page.getByRole("region",{name:"Interactive plan",exact:true});
   await expect(plan).toBeVisible();
   await plan.getByRole("combobox",{name:"Feature type"}).selectOption("plot");
   await expect(plan.locator("svg g[role=button]")).toHaveCount(count);
   await plan.getByRole("searchbox").fill("plot "+count);
   await plan.getByRole("button",{name:new RegExp("plot "+count+"$","i")}).last().click();
   const dialog=plan.getByRole("dialog");
   await expect(dialog.getByText("Area on source plan")).toBeVisible();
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
