import { expect, test } from "@playwright/test";
test("root uses permanent redirect with all campaign parameters; destination is not a loop", async ({request})=>{
 const query="?utm_source=tiktok&utm_campaign=doha_opening_202612&ttclid=fixture%2B1&plot=57";
 const root=await request.get("/"+query,{maxRedirects:0});
 expect(root.status()).toBe(308);
 const target=new URL(root.headers().location,"http://127.0.0.1:3000");
 expect(target.pathname).toBe("/ar");
 expect(target.search).toBe(query);
 const landing=await request.get(target.pathname+target.search,{maxRedirects:0});
 expect(landing.status()).toBe(200);
});
test("public pages declare page-specific reciprocal canonicals and isolated site stays noindex",async({page})=>{
 for(const [path,canonical,ar,en] of [
 ["/ar","/ar","/ar","/en"],
 ["/en","/en","/ar","/en"],
 ["/ar/projects","/ar/projects","/ar/projects","/en/projects"],
 ["/doha","/doha","/doha","/en/projects/doha-hills"],
 ["/en/projects/doha-hills","/en/projects/doha-hills","/doha","/en/projects/doha-hills"]
 ]){
  await page.goto(path,{waitUntil:"domcontentloaded"});
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href",new RegExp(canonical+"$"));
  for(const [lang,href] of [["ar",ar],["en",en]]) await expect(page.locator('link[rel="alternate"][hreflang="'+lang+'"]')).toHaveAttribute("href",new RegExp(href+"$"));
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content",/noindex/);
 }
});
