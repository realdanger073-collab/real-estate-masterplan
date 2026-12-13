import { approvedCampaignParameters, isWebsiteAnalyticsPath, safeAnalyticsReferrer } from "@/lib/website-analytics";

export const touchConsent = "snap-tiktok-v2";
export const touchLifetime = 90 * 86400 * 1000;
export const touchCookie = "awaed_lead_touch_v2";
export type Source = "tiktok" | "snapchat" | "google" | "instagram" | "facebook" | "bing" | "youtube" | "newsletter" | "direct";
export type Confidence = "high" | "medium" | "low";
type ClickType = "ttclid" | "sccid" | "gclid";
type Family = "tiktok" | "snapchat" | "other";
export type Touch = {source:Source;source_confidence:Confidence;medium:string|null;campaign:string|null;content:string|null;utm_term:string|null;click_type:ClickType|null;click_id:string|null;referrer:string;landing_url:string;ua_family:Family;timestamp:string;utm_source:Source|null};
export type TouchState = {first_touch:Touch;last_touch:Touch;expires:number};
const sources = new Set(["tiktok","snapchat","google","instagram","facebook","bing","youtube","newsletter"]);
const clickSource:Record<ClickType,Source>={ttclid:"tiktok",sccid:"snapchat",gclid:"google"};
const knownHosts = new Set(["awaedreal.sa","www.awaedreal.sa","awaed-real-estate-preview.realdanger073.workers.dev"]);
export function validLanding(raw:string,fixture=false){
 try {
  const u=new URL(raw);
  const local=fixture&&u.origin==="http://127.0.0.1:13100";
  if ((!local&&(!knownHosts.has(u.hostname)||u.protocol!=="https:"||u.port))||u.username||u.password||!isWebsiteAnalyticsPath(u.pathname))return null;
  return u.origin+u.pathname;
 }catch{return null;}
}
function one(params:URLSearchParams,key:string){const values=params.getAll(key);return values.length===1?values[0]:null;}
function clickValue(value:unknown,fixture=false){
 return typeof value==="string"&&value.length<=(160)&&value.length>=(fixture?3:8)&&/^[A-Za-z0-9_-]+$/.test(value)&&!/^\d+$/.test(value)?value:null;
}
function family(ua:string):Family{
 if(/musical_ly|BytedanceWebview|TikTok/i.test(ua))return "tiktok";
 if(/Snapchat/i.test(ua))return "snapchat";
 return "other";
}
function refSource(raw:string):Source|null{
 try{const h=new URL(raw).hostname.toLowerCase().replace(/^www\./,"");
 if(h==="tiktok.com")return "tiktok";if(h==="snapchat.com")return "snapchat";
 if(["google.com","google.com.sa","google.sa"].includes(h))return "google";
 if(["instagram.com","facebook.com","bing.com","youtube.com"].includes(h))return h.split(".")[0] as Source;
 }catch{}return null;
}
function resolve(utm:Source|null,click:ClickType|null,ua:Family,referrer:string):[Source,Confidence]{
 if(utm)return [utm,"high"];
 if(click)return [clickSource[click],"high"];
 const ref=refSource(referrer);
 if(ua!=="other")return [ua,"medium"];
 if(ref)return [ref,"medium"];
 return ["direct","low"];
}
export function observedTouch(raw:string,ua:string,ref:string,now=Date.now(),fixture=false):Touch|null{
 const landing_url=validLanding(raw,fixture);if(!landing_url)return null;
 const p=new URL(raw).searchParams;
 const originalSource=one(p,"utm_source")?.toLowerCase();
 const utm_source=originalSource&&sources.has(originalSource)?originalSource as Source:null;
 const normalized=new URLSearchParams(p);if(utm_source)normalized.set("utm_source",utm_source);
 const labels=approvedCampaignParameters(k=>normalized.getAll(k));
 const candidates: [ClickType,string|null][]=[["ttclid",clickValue(one(p,"ttclid"),fixture)],["sccid",clickValue(p.getAll("sccid").length+p.getAll("ScCid").length===1?(p.get("sccid")??p.get("ScCid")):null,fixture)],["gclid",clickValue(one(p,"gclid"),fixture)]];
 const valid=candidates.filter(x=>x[1]);
 // Ambiguous multiple ad identifiers are discarded; explicit UTM still wins.
 const [click_type,click_id]=valid.length===1?valid[0]:[null,null];
 const ua_family=family(ua);
 const safeRef=safeAnalyticsReferrer(ref);
 const referrer=safeRef?new URL(safeRef).origin:"";
 const [source,source_confidence]=resolve(utm_source,click_type,ua_family,referrer);
 const compatibleClick=click_type&&clickSource[click_type]===source;
 return {source,source_confidence,medium:labels.get("utm_medium")??(compatibleClick?(source==="google"?"cpc":"paid_social"):null),
 campaign:labels.get("utm_campaign")??(fixture&&one(p,"utm_campaign")==="test"?"test":null),content:labels.get("utm_content"),
 utm_term:fixture&&one(p,"utm_term")==="test"?"test":null,click_type:compatibleClick?click_type:null,click_id:compatibleClick?click_id:null,referrer,landing_url,ua_family,timestamp:new Date(now).toISOString(),utm_source};
}
export function checkedTouch(input:unknown,now=Date.now(),fixture=false):Touch|null{
 if(!input||typeof input!=="object")return null;
 const x=input as Partial<Touch>;const landing_url=typeof x.landing_url==="string"?validLanding(x.landing_url,fixture):null;
 const ts=typeof x.timestamp==="string"?Date.parse(x.timestamp):NaN;
 if(!landing_url||!Number.isFinite(ts)||ts>now+60000||now-ts>touchLifetime)return null;
 const p=new URLSearchParams();
 for(const [key,value] of [["utm_source",x.utm_source],["utm_medium",x.medium],["utm_campaign",x.campaign],["utm_content",x.content],["utm_term",x.utm_term]] as const)if(typeof value==="string")p.set(key,value);
 if(x.click_type&&Object.hasOwn(clickSource,x.click_type)&&clickValue(x.click_id,fixture))p.set(x.click_type,x.click_id!);
 const ua=x.ua_family==="tiktok"?"TikTok":x.ua_family==="snapchat"?"Snapchat":"";
 return observedTouch(landing_url+"?"+p.toString(),ua,typeof x.referrer==="string"?x.referrer:"",ts,fixture);
}
export function checkedState(input:unknown,now=Date.now(),fixture=false):TouchState|null{
 if(!input||typeof input!=="object")return null;
 const x=input as Partial<TouchState>;
 const first=checkedTouch(x.first_touch,now,fixture),last=checkedTouch(x.last_touch,now,fixture);
 if(!first||!last||!Number.isFinite(x.expires)||x.expires!<=now||x.expires!>Date.parse(first.timestamp)+touchLifetime+1000||Date.parse(last.timestamp)<Date.parse(first.timestamp))return null;
 return {first_touch:first,last_touch:last,expires:x.expires!};
}
export function advanceTouch(previous:TouchState|null,observed:Touch,now=Date.now()):TouchState{
 if(!previous)return {first_touch:observed,last_touch:observed,expires:now+touchLifetime};
 const paid=Boolean(observed.click_id||(observed.utm_source&&["paid_social","cpc"].includes(observed.medium??"")));
 const key=(t:Touch)=>JSON.stringify([t.source,t.medium,t.campaign,t.content,t.utm_term,t.click_type,t.click_id]);
 return paid&&key(observed)!==key(previous.last_touch)?{...previous,last_touch:observed}:previous;
}
export function safeTouchRow(state:TouchState){
 const {click_id:firstId,...first_touch}=state.first_touch;
 const {click_id,...last_touch}=state.last_touch;
 return {source:last_touch.source,source_confidence:last_touch.source_confidence,medium:last_touch.medium,campaign:last_touch.campaign,content:last_touch.content,utm_term:last_touch.utm_term,click_id,first_touch,last_touch,referrer:last_touch.referrer||null,landing_url:last_touch.landing_url,ua_family:last_touch.ua_family};
}
