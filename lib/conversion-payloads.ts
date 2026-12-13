import "server-only";
import {createHash} from "node:crypto";

// Preparation only. Never call vendors from a browser or without a separately approved, recorded contact-data consent.
type ConfirmedLead = {eventId:string;phone:string;email?:string|null;createdAt:number;sourceUrl:string;clickId?:string|null;source?:string|null;kind:"public"|"internal"|"test";persisted:boolean;contactSharingConsent:boolean};
export function normalizeConversionPhone(raw:string):string|null{
 const n=raw.replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)-(d.charCodeAt(0)>=0x06f0?0x06f0:0x0660))).replace(/[\s()-]/g,"");
 const e=/^05\d{8}$/.test(n)?"+966"+n.slice(1):/^9665\d{8}$/.test(n)?"+"+n:/^00[1-9]\d{7,14}$/.test(n)?"+"+n.slice(2):n;
 return /^\+[1-9]\d{7,14}$/.test(e)?e:null;
}
const digest=(s:string)=>createHash("sha256").update(s,"utf8").digest("hex");
const allowedPage=new Set(["/doha","/ar/projects/doha-hills","/en/projects/doha-hills"]);
function safePage(raw:string){
 try{const u=new URL(raw);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&["awaedreal.sa","awaed-real-estate-preview.realdanger073.workers.dev"].includes(u.hostname)&&allowedPage.has(u.pathname)?u.origin+u.pathname:null;}catch{return null;}
}
export function prepareConversionPayloads(lead:ConfirmedLead, config:{tiktokPixel:string;snapPixel:string;snapEvent:string}, now=Date.now()){
 // No historical replay, duplicate UUID construction, PII or consent inference.
 if(!lead.persisted||!lead.contactSharingConsent||lead.kind!=="public"||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(lead.eventId)||!Number.isFinite(lead.createdAt)||lead.createdAt>now||now-lead.createdAt>86400000)return null;
 const url=safePage(lead.sourceUrl),phone=normalizeConversionPhone(lead.phone);
 const email=lead.email?.trim().toLowerCase()??"";
 const emailHash=email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?digest(email):undefined;
 if(!url||(!phone&&!emailHash)||!(/^[A-Za-z0-9]{8,64}$/.test(config.tiktokPixel))||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(config.snapPixel)||!["SIGN_UP","CUSTOM_EVENT_1","CUSTOM_EVENT_2","CUSTOM_EVENT_3","CUSTOM_EVENT_4","CUSTOM_EVENT_5"].includes(config.snapEvent))return null;
 const click=typeof lead.clickId==="string"&&/^[A-Za-z0-9_-]{8,160}$/.test(lead.clickId)&&!/^\d+$/.test(lead.clickId)?lead.clickId:null;
 return {
  tiktok:{event_source:"web",event_source_id:config.tiktokPixel,data:[{event:"SubmitForm",event_time:Math.floor(lead.createdAt/1000),event_id:lead.eventId,user:{...(phone?{phone:digest(phone)}:{}),...(emailHash?{email:emailHash}:{}),...(click&&lead.source==="tiktok"?{ttclid:click}:{})},page:{url}}]},
  snapchat:{data:[{event_name:config.snapEvent,event_time:Math.floor(lead.createdAt/1000),event_id:lead.eventId,action_source:"WEB",event_source_url:url,user_data:{...(phone?{ph:digest(phone.slice(1))}:{}),...(emailHash?{em:emailHash}:{}),...(click&&lead.source==="snapchat"?{sc_click_id:click}:{})}}]},
  ga4:{event:"generate_lead",event_id:lead.eventId}
 };
}
// Intentionally no fetch, token access, queue drain or automatic wiring to customer requests.
// Confirm exact live GTM Snap event mapping and TikTok phone normalization in vendor test tools first.
