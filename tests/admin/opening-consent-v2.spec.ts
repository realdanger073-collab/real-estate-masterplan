import {expect,test} from "@playwright/test";
const official="https://awaedreal.sa",local="http://127.0.0.1:13100";
test.use({serviceWorkers:"block"});
test.skip(process.env.NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2!=="1","This contract runs with explicit V2 consent enabled.");
test("V2 compact consent rejects all or activates approved measurement only",async({browser})=>{
 for(const accept of [false,true]){
 const ctx=await browser.newContext({serviceWorkers:"block",viewport:{width:390,height:844}});
 let loads=0;
 await ctx.routeWebSocket("**/*",socket=>socket.close());
 await ctx.route("**/*",async route=>{
  const u=new URL(route.request().url());
  if(u.origin==="https://www.googletagmanager.com"&&u.pathname==="/gtm.js"){loads++;return route.fulfill({status:200,contentType:"application/javascript",body:"/* isolated stub */"});}
  if(u.origin!==official)return route.abort();
  const headers={...route.request().headers()};delete headers.host;if(headers.origin===official)headers.origin=local;
  return route.fulfill({response:await route.fetch({url:local+u.pathname+u.search,headers,maxRedirects:0,timeout:30000})});
 });
 try{
 const p=await ctx.newPage();await p.goto(official+"/en/about");
 const banner=p.getByRole("complementary",{name:"Privacy preferences"});
 await expect(banner).toBeVisible();await expect(banner.getByRole("button")).toHaveCount(2);
 expect(loads).toBe(0);
 const rect=await banner.boundingBox();expect(rect!.x).toBeLessThan(20);expect(rect!.x+rect!.width).toBeLessThanOrEqual(390);
 await banner.getByRole("button",{name:accept?"Accept":"Decline",exact:true}).click();
 if(accept){
  await expect.poll(()=>loads).toBe(1);
  await expect.poll(()=>p.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("snap-tiktok-v2");
  await expect.poll(()=>p.evaluate(()=>((window as Window&{dataLayer?:unknown[]}).dataLayer??[]).some(e=>{const a=e as ArrayLike<unknown>;return a?.[0]==="consent"&&a?.[1]==="update"&&JSON.stringify(a[2])===JSON.stringify({analytics_storage:"granted",ad_storage:"granted",ad_user_data:"granted",ad_personalization:"denied"});}))).toBeTruthy();
  await expect.poll(()=>p.evaluate(()=>((window as Window&{dataLayer?:{event?:string}[]}).dataLayer??[]).some(e=>e.event==="awaed_ads_ready"))).toBeTruthy();
 }else{
  await expect.poll(()=>p.evaluate(()=>localStorage.getItem("awaed-analytics-consent"))).toBe("no");
  await expect(p.locator("#awaed-gtm")).toHaveCount(0);expect(loads).toBe(0);
 }
 }finally{await ctx.close();}
 }
});
