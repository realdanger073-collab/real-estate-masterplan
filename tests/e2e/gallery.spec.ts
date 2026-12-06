import {test,expect} from "@playwright/test";
for(const locale of ["ar","en"]){
 test("gallery "+locale,async({page})=>{
 await page.goto("/"+locale+"/gallery");
 await expect(page.locator("main h1")).toBeVisible();
 const grid=page.getByTestId("gallery-images");
 await expect(grid.locator("button")).toHaveCount(12);
 await grid.locator("button").first().click();
 await expect(page.locator("main dialog")).toBeVisible();
 await page.keyboard.press("Escape");
 await expect(page.locator("main dialog")).not.toBeVisible();
 await page.getByRole("button",{name:locale==="ar"?"عرض المزيد":"Show more"}).click();
 await expect(grid.locator("button")).toHaveCount(24);
 const overflow=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,elements:[...document.querySelectorAll("body *")].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+0.01||r.left< -0.01}).slice(0,25).map(e=>({tag:e.tagName,cls:e.getAttribute("class"),right:e.getBoundingClientRect().right,left:e.getBoundingClientRect().left}))})); console.log(JSON.stringify(overflow)); expect(overflow.scroll<=overflow.width).toBeTruthy();
 });
}

import albums from "../../data/gallery-draft.json";
for (const locale of ["ar","en"]) {
 test("all albums "+locale,async({page})=>{
 await page.goto("/"+locale+"/gallery");
 for(const album of albums.filter(a=>a.id!=="albashayer")){
 await page.getByRole("button",{name:locale==="ar"?album.ar:album.en,exact:true}).click();
 const grid=page.getByTestId("gallery-images");
 await expect(grid.locator("button")).toHaveCount(Math.min(12,album.images.length));
 await expect(grid.locator("img").first()).toHaveAttribute("src",album.images[0].replace(/([^/]+)\.[^.]+$/, "thumbs/$1.webp"));
 await grid.locator("button").first().click();
 await expect(page.locator("main dialog")).toBeVisible();
 await expect(page.locator("main dialog img")).toHaveAttribute("src",album.images[0]);
 await expect(page.locator("main dialog img")).toHaveJSProperty("complete",true);
 expect(await page.locator("main dialog img").evaluate((im:HTMLImageElement)=>im.naturalWidth)).toBeGreaterThan(0);
 await page.keyboard.press("Escape");
 await expect(page.locator("main dialog")).not.toBeVisible();
 }
 });
}

for(const locale of ["ar","en"]){test("video playback "+locale,async({page})=>{
 test.setTimeout(120000);
 await page.goto("/"+locale+"/gallery");
 for(const album of albums.filter(a=>a.id!=="albashayer")){
 await page.getByRole("button",{name:locale==="ar"?album.ar:album.en,exact:true}).click();
 const videos=page.locator("main video");
 await expect(videos).toHaveCount(album.id==="dhahban"?1:2);
 for(const video of await videos.all()){
 await expect(video).toHaveAttribute("preload","none");
 const result=await video.evaluate(async(v:HTMLVideoElement)=>{v.muted=true;await v.play();await new Promise(r=>setTimeout(r,700));const result={duration:v.duration,time:v.currentTime,width:v.videoWidth,error:v.error?.code};v.pause();return result;});
 expect(result.duration).toBeGreaterThan(15);expect(result.time).toBeGreaterThan(0);expect(result.width).toBeGreaterThan(0);expect(result.error).toBeUndefined();
 }
 }
 });}
