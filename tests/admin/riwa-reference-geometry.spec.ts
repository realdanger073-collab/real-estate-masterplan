import { test, expect } from "@playwright/test";
const fixture = "http://127.0.0.1:13912";

test("Riwa 1 block inquiry records its source context and not a fabricated parcel ID", async ({page, request}) => {
  await request.post(fixture + "/__fixture/reset");
  await page.goto("/en/riwa1");
  const plan = page.getByRole("region", {name:"Interactive plan",exact:true});
  await expect(plan).toBeVisible();
  await plan.getByRole("combobox",{name:"Feature type"}).selectOption("block");
  await plan.getByRole("searchbox").fill("Block 19");
  await plan.getByRole("button",{name:"Block 19 - Residential",exact:true}).last().click();
  const dialog=plan.getByRole("dialog");
  await expect(dialog.getByRole("heading",{name:"Block 19 - Residential"})).toBeVisible();
  await expect(dialog.getByText("Residential; 8 plots in the block schedule.")).toBeVisible();
  await dialog.getByRole("button",{name:"Register interest in this feature"}).click();
  await dialog.getByLabel("Your name").fill("Riwa test");
  await dialog.getByLabel("Mobile number").fill("0500000123");
  await expect(dialog.getByLabel("Request message")).toHaveValue(/Block 19 - Residential/);
  await dialog.getByRole("button",{name:"Register purchase interest",exact:true}).click();
  await expect(dialog.getByRole("button",{name:"Your interest has been registered"})).toBeVisible();
  const state=await (await request.get(fixture+"/__fixture/state")).json();
  expect(state.customer_requests).toEqual([expect.objectContaining({project:"riwa-1", category:"interest", plot_id:null, notes:expect.stringContaining("Block 19 - Residential")})]);
});

test("Riwa 2 masterplan shows source plot selection and illustrated layer", async ({page,request}) => {
  await request.post(fixture + "/__fixture/reset");
  await page.goto("/en/masterplan?project=riwa-2");
  const plan=page.getByRole("region",{name:"Interactive plan",exact:true});
  await expect(plan).toBeVisible();
  await plan.getByRole("button",{name:"Illustrated plan layer"}).click();
  await expect(plan.locator("svg image")).toHaveAttribute("href","/project-plans/riwa-2.webp");
  await plan.getByRole("combobox",{name:"Feature type"}).selectOption("plot");
  await plan.getByRole("searchbox").fill("Commercial plot 1");
  await plan.getByRole("button",{name:"Commercial plot 1",exact:true}).last().click();
  await expect(plan.getByRole("dialog").getByRole("heading",{name:"Commercial plot 1",exact:true})).toBeVisible();
  await expect(plan.getByRole("dialog").getByText(/5,763.63/)).toBeVisible();
  await expect(plan.getByRole("dialog").getByText("Area on source plan")).toBeVisible();
});
