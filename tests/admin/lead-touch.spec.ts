import { expect,test } from "@playwright/test";
const fixture="http://127.0.0.1:13912";
test.skip(process.env.NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2!=="1","Explicit opt-in attribution fixture only");
test("V2 consented and declined acquisition rows, redirect, language and first/last touch",async({page,context,request})=>{
 await request.post(fixture+"/__fixture/reset");
 await context.route("**/*",r=>new URL(r.request().url()).origin==="http://127.0.0.1:13100"?r.continue():r.abort());
 const read=async()=>(await request.get(fixture+"/__fixture/state")).json();
 try{
  const cases=[
   {path:"/doha?utm_source=tiktok&utm_campaign=test&ttclid=abc",source:"tiktok",campaign:"test",click:"abc",consent:"snap-tiktok-v2"},
   {path:"/doha/opening?utm_source=snapchat&utm_campaign=test&sccid=abc",source:"snapchat",campaign:"test",click:"abc",consent:"snap-tiktok-v2"},
   {path:"/doha",source:"direct",campaign:null,click:null,consent:"snap-tiktok-v2"},
   {path:"/doha?ttclid=abc",source:null,campaign:null,click:null,consent:"no"},
  ];
  for(const [i,c] of cases.entries()){
   await context.clearCookies();await page.goto("/doha");await page.evaluate(v=>{localStorage.clear();sessionStorage.clear();localStorage.setItem("awaed-analytics-consent",v);},c.consent);
   await context.clearCookies();await page.goto(c.path);
   if(i===1)await expect(page).toHaveURL(/\/doha\?utm_source=snapchat&utm_campaign=test&sccid=abc/);
   const form=page.locator("#contact form");
   const name="Synthetic Touch "+i;
   await form.locator('input[name="name"]').fill(name);await form.locator('input[name="phone"]').fill("050000009"+i);
   await form.locator('button[type="submit"]').first().click();
   await expect.poll(async()=>(await read()).customer_requests.find((r:{name:string})=>r.name===name)).toBeTruthy();
   const row=(await read()).customer_requests.find((r:{name:string})=>r.name===name);
   expect(row.source??null).toBe(c.source);expect(row.campaign??null).toBe(c.campaign);expect(row.click_id??null).toBe(c.click);
   if(c.source){expect(row.source_confidence).toBe(c.source==="direct"?"low":"high");expect(row.first_touch.click_id).toBeUndefined();expect(row.last_touch.click_id).toBeUndefined();expect(row.landing_url).not.toContain("?");}
  }
  await page.goto("/doha/opening?lang=en&utm_source=tiktok&ttclid=abc");
  await expect(page).toHaveURL(/\/en\/projects\/doha-hills\?lang=en&utm_source=tiktok&ttclid=abc/);
  await expect(page.locator('a[hreflang="ar"]').first()).toHaveAttribute("href",/utm_source=tiktok.*ttclid=abc/);
 }finally{await request.post(fixture+"/__fixture/reset");}
});
