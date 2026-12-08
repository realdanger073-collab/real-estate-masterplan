import { expect, test } from "@playwright/test";

for (const project of [1, 2]) test("Riwa " + project + " numbers survive a font outage and the basemap is requested", async ({ page }) => {
  let styleRequested = false;
  await page.route("https://tiles.openfreemap.org/styles/liberty", route => {
    styleRequested = true;
    return route.fulfill({json:{version:8,glyphs:"https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",sources:{context:{type:"geojson",data:{type:"FeatureCollection",features:[]}}},layers:[{id:"paper",type:"background",paint:{"background-color":"#F7F3E9"}}]}});
  });
  await page.route("https://tiles.openfreemap.org/fonts/**", route => route.abort());
  await page.goto("/en/riwa" + project);
  const map = page.getByTestId("unified-plan-map");
  await expect(map).toHaveAttribute("data-map-ready", "true", {timeout:30000});
  await expect(map).toHaveAttribute("data-basemap", "openfreemap");
  expect(styleRequested).toBe(true);
  const host = map.getByRole("region", {name:"Georeferenced plan"});
  await expect.poll(async()=>Number(await host.getAttribute("data-plot-numbers-rendered")), {timeout:30000}).toBeGreaterThan(0);
  const initial = Number(await host.getAttribute("data-plot-numbers-rendered"));
  expect(initial).toBeLessThanOrEqual(project===1?278:404);
  await map.getByRole("button",{name:"Zoom in",exact:true}).click();
  await expect.poll(async()=>Number(await host.getAttribute("data-plot-numbers-rendered")), {timeout:30000}).toBeGreaterThan(0);
});

test("Doha number labels render without remote fonts", async ({page,request})=>{
  await request.post("http://127.0.0.1:13912/__fixture/reset");
  await request.post("http://127.0.0.1:13912/__fixture/doha-published");
  await page.route("https://tiles.openfreemap.org/styles/liberty",r=>r.fulfill({json:{version:8,glyphs:"https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",sources:{},layers:[]}}));
  await page.route("https://tiles.openfreemap.org/fonts/**",r=>r.abort());
  await page.goto("/en/projects/doha-hills");
  await page.getByRole("region",{name:"Residential plan"}).scrollIntoViewIfNeeded();
  const host=page.locator("[data-plan-mode] [role=region]").first();
  await expect.poll(async()=>Number(await host.getAttribute("data-plot-numbers-rendered")), {timeout:30000}).toBeGreaterThan(0);
});
