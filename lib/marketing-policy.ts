import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
export const campaignCookie = "awaed_campaign";
export const campaignConsentMarker = "awaed_campaign_consent";
export const attributionSeconds = 7 * 86400;
export const campaignCode = /^[a-f0-9]{16}$/;
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
export const destinations = {"/ar":"الرئيسية","/en":"English home","/doha":"الدوحة هيلز","/riwa1":"رواء 1","/riwa2":"رواء 2","/en/projects/doha-hills":"Doha Hills","/en/riwa1":"Riwa 1","/en/riwa2":"Riwa 2"} as const;
export const platforms = {snapchat:"سناب شات",tiktok:"تيك توك",instagram:"إنستغرام",other:"أخرى"} as const;
// Approved Snapchat Ads account (Windsor.ai, confirmed 2026-12-08). Server and admin reporting only.
// This is an advertising account identifier, never a public Snapchat profile link; Fahd's and all other accounts are excluded.
export const approvedSnapchatAdAccount = {name:"مسوق عقاري Self Service",id:"50c0445c-4017-4829-a2ea-9a8e2d14b8ad"} as const;
export function isApprovedSnapchatAdAccount(id:unknown){return id===approvedSnapchatAdAccount.id;}
export function marketingEnabled(site:string|undefined,db:string|undefined) {
  return (site?.trim()==="https://awaed-real-estate-preview.realdanger073.workers.dev" && db?.trim()==="https://kjajmbhuntdouhockaao.supabase.co") || (site?.trim()==="https://awaedreal.sa" && db?.trim()==="https://vactyvjgpemngcjnzadr.supabase.co");
}
export function validDestination(value:string):value is keyof typeof destinations {return Object.hasOwn(destinations,value);}
function mac(secret:string,value:string){return createHmac("sha256",secret).update("awaed-marketing-v1\0"+value).digest("hex");}
export function createAttribution(secret:string,visit:string,browser:string=randomUUID(),now=Date.now()){
 if(secret.length<32||!uuid.test(visit)||!uuid.test(browser))throw new Error("Invalid attribution");
 const payload=[browser,visit,Math.floor(now/1000)+attributionSeconds].join(".");
 return payload+"."+mac(secret,payload);
}
export function readAttribution(secret:string,value:string|undefined,now=Date.now()){
 if(secret.length<32||!value||value.length>180)return null;
 const [browser,visit,expiry,sig,...rest]=value.split(".");
 if(rest.length||!uuid.test(browser??"")||!uuid.test(visit??"")||!/^\d{10}$/.test(expiry??"")||!/^[a-f0-9]{64}$/.test(sig??""))return null;
 const expiration=Number(expiry), seconds=Math.floor(now/1000);
 if(expiration<=seconds||expiration>seconds+attributionSeconds)return null;
 const expected=mac(secret,[browser,visit,expiry].join("."));
 if(!timingSafeEqual(Buffer.from(expected,"hex"),Buffer.from(sig,"hex")))return null;
 return {browser,visit,expiration};
}
export function visitorKey(secret:string,campaign:string,browser:string){return mac(secret,"visitor\0"+campaign+"\0"+browser);}
export function campaignMetrics(cost:number,visitors:number,converted:number){
 return {conversion:visitors>0?converted/visitors*100:null,costPerLead:converted>0&&cost>0?cost/converted:null};
}
