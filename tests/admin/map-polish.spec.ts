import { expect, test } from "@playwright/test";

for (const width of [390,1440]) test("Arabic overview labels stay visible and separated "+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto("/ar/masterplan");
  await page.locator("main details > summary").filter({hasText:"خريطة مواقع المشاريع"}).click();
  const labels=page.locator("[data-project-map-label]");
  await expect(labels).toHaveCount(4,{timeout:30000});
  await expect.poll(async()=>labels.evaluateAll(nodes=>{
    const boxes=nodes.map(n=>n.getBoundingClientRect());
    return nodes.every(n=>getComputedStyle(n).visibility==="visible") &&
      boxes.every((a,i)=>boxes.every((b,j)=>i===j||a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top));
  }),{timeout:15000}).toBe(true);
});

test("Dhahban renders five source-numbered drive-through units",async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/en/stations/dhahban");
  const map=page.getByTestId("unified-plan-map");
  await expect(map).toHaveAttribute("data-map-ready","true",{timeout:30000});
  await expect(map).toHaveAttribute("data-polygon-count","21");
  await expect.poll(async()=>Number(await map.getByRole("region",{name:"Local engineering plan"}).getAttribute("data-plot-numbers-rendered")),{timeout:30000}).toBe(5);
});
