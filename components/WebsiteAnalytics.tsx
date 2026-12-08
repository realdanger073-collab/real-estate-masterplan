"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackCampaignContact } from "@/components/MarketingContactTracker";
import { isOfficialAnalyticsHost, isWebsiteAnalyticsPath, safeAnalyticsLocation, safeAnalyticsReferrer } from "@/lib/website-analytics";

const ID = "GTM-M92HQPB5";
const KEY = "awaed-analytics-consent";
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
type AnalyticsEvent = "awaed_generate_lead" | "awaed_whatsapp_click" | "awaed_phone_click";
const denied = { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
const granted = {...denied, analytics_storage: "granted"};
const adsGranted = {...granted, ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted"};
function analyticsAllowed(value:string|null){return value==="yes"||value==="all";}
function consentState(value:string){return value==="all"?adsGranted:value==="yes"?granted:denied;}
let enabledForSession = false;

function consentGranted(){
  try { return analyticsAllowed(localStorage.getItem(KEY)); } catch { return false; }
}
function analyticsPayload(raw:string,referrer:string){
  const page=safeAnalyticsLocation(raw);
  return page?{awaed_page_location:page,awaed_page_referrer:safeAnalyticsReferrer(referrer)}:null;
}
export function trackAwaedEvent(event: AnalyticsEvent) {
  if(event==="awaed_whatsapp_click")trackCampaignContact("whatsapp");
  else if(event==="awaed_phone_click")trackCampaignContact("phone");
  if(!enabledForSession || !consentGranted() || !document.getElementById("awaed-gtm"))return;
  const payload=analyticsPayload(location.href,document.referrer);
  if(payload)(window as AnalyticsWindow).dataLayer?.push({event,...payload});
}

export function WebsiteAnalytics({enabled}:{enabled:boolean}) {
  const path=usePathname();
  const search=useSearchParams().toString();
  const [allowed,setAllowed]=useState(false);
  const [choice,setChoice]=useState<string|null>(null);
  const last=useRef<string|null>(null);
  const adsActive=useRef(false);
  const [editing,setEditing]=useState(false);
  const publicPage=isWebsiteAnalyticsPath(path??"");
  useEffect(()=>{
    enabledForSession=enabled;
    setAllowed(enabled&&isOfficialAnalyticsHost(location.hostname));
    try{setChoice(localStorage.getItem(KEY)??"unset");}catch{setChoice("unset");}
    return ()=>{enabledForSession=false;};
  },[enabled]);
  useEffect(()=>{
    if(!allowed)return;
    // Local storage consent is origin-wide. Synchronize other open tabs and
    // restored documents; a loaded third-party script cannot be unloaded safely.
    function syncConsent(){
      let next="unset";
      try{next=localStorage.getItem(KEY)??"unset";}catch{}
      if((!analyticsAllowed(next)||(adsActive.current&&next!=="all")) && document.getElementById("awaed-gtm")){
        (window as AnalyticsWindow).gtag?.("consent","update",consentState(next));
        location.reload();
        return;
      }
      setChoice(analyticsAllowed(next)||next==="no"?next:"unset");
    }
    function onStorage(event:StorageEvent){
      if(event.key===KEY||event.key===null)syncConsent();
    }
    window.addEventListener("storage",onStorage);
    window.addEventListener("pageshow",syncConsent);
    return ()=>{
      window.removeEventListener("storage",onStorage);
      window.removeEventListener("pageshow",syncConsent);
    };
  },[allowed]);
  useEffect(()=>{
    if(!allowed||!publicPage||!analyticsAllowed(choice)||!consentGranted())return;
    const payload=analyticsPayload(location.href,last.current??document.referrer);
    if(!payload)return;
    const w=window as AnalyticsWindow;
    w.dataLayer=w.dataLayer||[];
    if(!document.getElementById("awaed-gtm")){
      w.gtag=function(){w.dataLayer!.push(arguments);};
      w.gtag("consent","default",denied);
      w.gtag("consent","update",consentState(choice!));
      // Make sanitized URL available before container initialization. GTM must use these variables, not Page URL.
      w.dataLayer.push(payload);
      w.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});
      w.dataLayer.push({event:"awaed_analytics_ready",...payload});
      const script=document.createElement("script");
      script.id="awaed-gtm";
      script.async=true;
      script.referrerPolicy="no-referrer";
      script.src="https://www.googletagmanager.com/gtm.js?id="+ID;
      document.head.appendChild(script);
    }
    if(choice==="all"&&!adsActive.current){
      w.gtag?.("consent","update",adsGranted);
      adsActive.current=true;
      w.dataLayer.push({event:"awaed_ads_ready",...payload});
    }
    if(last.current!==payload.awaed_page_location){
      w.dataLayer.push({event:"awaed_page_view",...payload});
      last.current=payload.awaed_page_location;
    }
  },[allowed,publicPage,choice,path,search]);
  // A loaded third-party script cannot be removed reliably in-place.
  // Use a new document for ordinary links leaving the public allowlist.
  // The layout-effect reload is a fallback for programmatic/history transitions,
  // not a sandbox for arbitrary third-party scripts.
  useEffect(()=>{
    if(!allowed)return;
    function leavePublic(event:MouseEvent){
      if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      if(!document.getElementById("awaed-gtm"))return;
      const a=event.target instanceof Element?event.target.closest<HTMLAnchorElement>("a[href]"):null;
      if(!a||a.hasAttribute("download")||(a.target&&a.target!=="_self"))return;
      let destination:URL;
      try{destination=new URL(a.href,location.href);}catch{return;}
      if(destination.origin!==location.origin||isWebsiteAnalyticsPath(destination.pathname))return;
      event.preventDefault();
      location.assign(destination.href);
    }
    document.addEventListener("click",leavePublic,true);
    return ()=>document.removeEventListener("click",leavePublic,true);
  },[allowed]);
  useLayoutEffect(()=>{
    if(publicPage)return;
    last.current=null;
    if(document.getElementById("awaed-gtm"))location.reload();
  },[publicPage,path]);
  useEffect(()=>{
    if(!allowed||!publicPage||!analyticsAllowed(choice))return;
    function click(event:MouseEvent){
      const anchor=event.target instanceof Element?event.target.closest("a[href]"):null;
      if(!anchor)return;
      try{
        const url=new URL(anchor.getAttribute("href")||"",location.origin);
        if(url.protocol==="tel:")trackAwaedEvent("awaed_phone_click");
        else if(url.protocol==="https:"&&["wa.me","api.whatsapp.com","web.whatsapp.com"].includes(url.hostname))trackAwaedEvent("awaed_whatsapp_click");
      }catch{}
    }
    document.addEventListener("click",click,true);
    return()=>document.removeEventListener("click",click,true);
  },[allowed,publicPage,choice]);
  function choose(value:string){
    try{localStorage.setItem(KEY,value);}catch{return;}
    setEditing(false);
    setChoice(value);
    if(value==="no"||(adsActive.current&&value!=="all")){
      (window as AnalyticsWindow).gtag?.("consent","update",consentState(value));
      location.reload();
    }
  }
  if(!allowed||!publicPage||choice===null)return null;
  const en=path?.startsWith("/en");
  return <aside className="fixed bottom-4 left-4 z-50 max-w-xs rounded-lg border bg-white p-3 text-sm text-black shadow" dir={en?"ltr":"rtl"}>
    {choice==="unset"||editing?<><p>{en?"Optional privacy preferences":"تفضيلات الخصوصية الاختيارية"}</p><p className="mt-1 text-xs">{en?"Analytics measures website use. Advertising measures campaign conversions and may personalize ads through Google, Snapchat and TikTok. You can decline or change your choice anytime.":"تساعدنا الإحصاءات على قياس استخدام الموقع، ويساعد التتبع الإعلاني على قياس الحملات وقد يخصص الإعلانات عبر Google وسناب وتيك توك. يمكنك الرفض أو تعديل اختيارك في أي وقت."}</p><div className="mt-2 flex flex-wrap gap-3"><button type="button" onClick={()=>choose("yes")}>{en?"Analytics only":"الإحصاءات فقط"}</button><button type="button" onClick={()=>choose("all")}>{en?"Analytics and advertising":"الإحصاءات والإعلانات"}</button><button type="button" onClick={()=>choose("no")}>{en?"Decline":"رفض الكل"}</button></div></>:<button type="button" onClick={()=>setEditing(true)}>{en?"Privacy preferences":"تفضيلات الخصوصية"}</button>}
  </aside>;
}
