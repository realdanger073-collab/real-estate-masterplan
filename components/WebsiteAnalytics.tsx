"use client";

import { createPortal } from "react-dom";
import { captureLeadAttribution, clearLeadAttribution } from "@/lib/lead-attribution-client";
import { captureLeadTouch, clearLeadTouch } from "@/lib/lead-touch-client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackCampaignContact } from "@/components/MarketingContactTracker";
import { approvedCampaignParameters, isOfficialAnalyticsHost, isWebsiteAnalyticsPath, safeAnalyticsLocation, safeAnalyticsReferrer } from "@/lib/website-analytics";

import { isPreviewQaSession, previewQaContainer, previewQaLocation, previewQaSessionKey } from "@/lib/preview-analytics-qa";

const ID = "GTM-M92HQPB5";
const KEY = "awaed-analytics-consent";
const campaignSessionKey = "awaed-approved-campaign";
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
type AnalyticsEvent = "awaed_generate_lead" | "awaed_whatsapp_click" | "awaed_phone_click";
const denied = { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
const granted = {...denied, analytics_storage: "granted"};
const adsChoice = process.env.NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2 === "1" ? "snap-tiktok-v2" : "snap-tiktok-v1";
function advertisingAllowed(value:string|null,qa=false){return value===(qa?"all":adsChoice);}
function analyticsAllowed(value:string|null,qa=false){return value==="yes"||advertisingAllowed(value,qa);}
function consentState(value:string|null,qa=false){return advertisingAllowed(value,qa)?{...granted,ad_storage:"granted",ad_user_data:"granted",ad_personalization:qa?"granted":"denied"}:value==="yes"?granted:denied;}
let enabledForSession = false;
let previewForSession = false;

function consentGranted(){
  try { return analyticsAllowed(localStorage.getItem(KEY),previewForSession); } catch { return false; }
}
function clearCampaignSession(){
  clearLeadAttribution();
  try { sessionStorage.removeItem(campaignSessionKey); } catch {}
}
function sessionCampaignLocation(raw:string){
  const safe = safeAnalyticsLocation(raw);
  if (!safe) return null;
  const page = new URL(safe);
  try {
    if (page.search) {
      sessionStorage.setItem(campaignSessionKey, page.search);
    } else {
      const previous = new URLSearchParams(sessionStorage.getItem(campaignSessionKey) ?? "");
      page.search = approvedCampaignParameters(key => previous.getAll(key)).toString();
    }
  } catch {}
  return page.href;
}
function analyticsPayload(raw:string,referrer:string){
  const page=previewForSession?previewQaLocation(raw):sessionCampaignLocation(raw);
  return page?{awaed_page_location:page,awaed_page_referrer:previewForSession?"":safeAnalyticsReferrer(referrer)}:null;
}
type LeadKind = "purchase_interest" | "partnership" | "inquiry" | "whatsapp_inquiry";
export function trackAwaedEvent(event: AnalyticsEvent, leadKind?: LeadKind, campaignContact=true, eventId?:string) {
  if(campaignContact&&event==="awaed_whatsapp_click")trackCampaignContact("whatsapp");
  else if(campaignContact&&event==="awaed_phone_click")trackCampaignContact("phone");
  if(!enabledForSession || !consentGranted() || !document.getElementById("awaed-gtm"))return;
  const payload=analyticsPayload(location.href,document.referrer);
  const dedupeKey=event==="awaed_generate_lead"&&eventId&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(eventId)?"awaed-lead-event:"+eventId:null;
  try{if(payload&&dedupeKey&&sessionStorage.getItem(dedupeKey))return;}catch{}
  if(payload)(window as AnalyticsWindow).dataLayer?.push({event,...payload,...(event==="awaed_generate_lead" && leadKind ? {awaed_lead_type:leadKind}: {}),...(event==="awaed_generate_lead"&&eventId&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(eventId)?{event_id:eventId,awaed_event_id:eventId}:{})});
  if(payload&&dedupeKey){try{sessionStorage.setItem(dedupeKey,"1");}catch{}}
}

export function WebsiteAnalytics({enabled,previewEnabled=false}:{enabled:boolean;previewEnabled?:boolean}) {
  const path=usePathname();
  const search=useSearchParams().toString();
  const [allowed,setAllowed]=useState(false);
  const [qa,setQa]=useState(false);
  const [choice,setChoice]=useState<string|null>(null);
  const last=useRef<string|null>(null);
  const adsActive=useRef(false);
  const [editing,setEditing]=useState(false);
  const publicPage=isWebsiteAnalyticsPath(path??"")&&(!qa||!search);
  useEffect(()=>{
    let sessionValue:string|null=null;
    try{sessionValue=sessionStorage.getItem(previewQaSessionKey);}catch{}
    const isolated=isPreviewQaSession(location.origin,previewEnabled,sessionValue);
    const official=enabled&&isOfficialAnalyticsHost(location.hostname);
    previewForSession=isolated;
    enabledForSession=official||isolated;
    setQa(isolated);
    const touchPreview=process.env.NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2==="1" && location.origin==="https://awaed-real-estate-preview.realdanger073.workers.dev";
    setAllowed(official||isolated||touchPreview);
    if(official&&document.referrer&&new URL(document.referrer).origin!==location.origin)clearCampaignSession();
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if(navigation?.type === "navigate" && (!document.referrer || new URL(document.referrer).origin !== location.origin)) clearLeadAttribution();
    try{const saved=localStorage.getItem(KEY);setChoice(analyticsAllowed(saved,isolated)||saved==="no"?saved:"unset");}catch{setChoice("unset");}
    return ()=>{enabledForSession=false;previewForSession=false;};
  },[enabled,previewEnabled]);
  useEffect(()=>{
    if(!allowed)return;
    // Local storage consent is origin-wide. Synchronize other open tabs and
    // restored documents; a loaded third-party script cannot be unloaded safely.
    function syncConsent(){
      let next="unset";
      try{next=localStorage.getItem(KEY)??"unset";}catch{}
      if(!analyticsAllowed(next,qa))clearCampaignSession();
      if(!advertisingAllowed(next,qa)){clearLeadAttribution();clearLeadTouch();}
      if((!analyticsAllowed(next,qa)||(adsActive.current&&!advertisingAllowed(next,qa))) && document.getElementById("awaed-gtm")){
        (window as AnalyticsWindow).gtag?.("consent","update",consentState(next,qa));
        location.reload();
        return;
      }
      setChoice(analyticsAllowed(next,qa)||next==="no"?next:"unset");
    }
    function onStorage(event:StorageEvent){
      if(event.key===KEY||event.key===null)syncConsent();
    }
    window.addEventListener("storage",onStorage);
    window.addEventListener("pageshow",syncConsent);
    function onHashChange(){if(qa&&document.getElementById("awaed-gtm")&&!previewQaLocation(location.href))location.reload();}
    window.addEventListener("hashchange",onHashChange);
    return ()=>{
      window.removeEventListener("storage",onStorage);
      window.removeEventListener("pageshow",syncConsent);
      window.removeEventListener("hashchange",onHashChange);
    };
  },[allowed,qa]);
  useEffect(()=>{
    if(!enabledForSession||!allowed||!publicPage||!analyticsAllowed(choice,qa)||!consentGranted())return;
    if(qa&&document.referrer&&!previewQaLocation(document.referrer))return;
    const payload=analyticsPayload(location.href,last.current??document.referrer);
    if(!payload)return;
    const w=window as AnalyticsWindow;
    w.dataLayer=w.dataLayer||[];
    if(!document.getElementById("awaed-gtm")){
      w.gtag=function(){w.dataLayer!.push(arguments);};
      w.gtag("consent","default",denied);
      w.gtag("consent","update",consentState(choice,qa));
      // Make sanitized URL available before container initialization. GTM must use these variables, not Page URL.
      w.dataLayer.push(payload);
      w.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});
      w.dataLayer.push({event:"awaed_analytics_ready",...payload});
      const script=document.createElement("script");
      script.id="awaed-gtm";
      script.async=true;
      script.referrerPolicy="no-referrer";
      script.src="https://www.googletagmanager.com/gtm.js?id="+(qa?previewQaContainer:ID);
      document.head.appendChild(script);
    }
    if(advertisingAllowed(choice,qa)&&!adsActive.current){
      w.gtag?.("consent","update",consentState(choice,qa));
      adsActive.current=true;
      w.dataLayer.push({event:"awaed_ads_ready",...payload});
    }
    if(last.current!==payload.awaed_page_location){
      w.dataLayer.push({event:"awaed_page_view",...payload});
      last.current=payload.awaed_page_location;
    }
  },[allowed,publicPage,choice,path,search,qa]);
  // Consent-aware first-party attribution, independent of pixel delivery.
  useEffect(()=>{
    if (isWebsiteAnalyticsPath(path??"")) {captureLeadAttribution(location.href);captureLeadTouch();}
  },[path,search,choice]);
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
      if(destination.origin!==location.origin)return;
      if(qa?previewQaLocation(destination.href):isWebsiteAnalyticsPath(destination.pathname))return;
      event.preventDefault();
      location.assign(destination.href);
    }
    document.addEventListener("click",leavePublic,true);
    return ()=>document.removeEventListener("click",leavePublic,true);
  },[allowed,qa]);
  useLayoutEffect(()=>{
    if(publicPage&&(!qa||previewQaLocation(location.href)))return;
    last.current=null;
    if(document.getElementById("awaed-gtm"))location.reload();
  },[publicPage,path,search,qa]);
  useEffect(()=>{
    if(!allowed||!publicPage||!analyticsAllowed(choice,qa))return;
    function click(event:MouseEvent){
      const anchor=event.target instanceof Element?event.target.closest("a[href]"):null;
      if(!anchor)return;
      try{
        const url=new URL(anchor.getAttribute("href")||"",location.origin);
        if(url.protocol==="tel:")trackAwaedEvent("awaed_phone_click",undefined,false);
        else if(url.protocol==="https:"&&["wa.me","api.whatsapp.com","web.whatsapp.com"].includes(url.hostname))trackAwaedEvent("awaed_whatsapp_click",undefined,false);
      }catch{}
    }
    document.addEventListener("click",click,true);
    return()=>document.removeEventListener("click",click,true);
  },[allowed,publicPage,choice]);
  function choose(value:string){
    try{localStorage.setItem(KEY,value);}catch{return;}
    if(!analyticsAllowed(value,qa))clearCampaignSession();
    if(!advertisingAllowed(value,qa)){clearLeadAttribution();clearLeadTouch();}
    setEditing(false);
    setChoice(value);
    if(value==="no"||(adsActive.current&&!advertisingAllowed(value,qa))){
      (window as AnalyticsWindow).gtag?.("consent","update",consentState(value,qa));
      location.reload();
    }
  }
  if(!allowed||!publicPage||choice===null||new URLSearchParams(search).has("campaign_ref")||(qa&&typeof window!=="undefined"&&!previewQaLocation(location.href)))return null;
  const en=path?.startsWith("/en");
  if(choice!=="unset"&&!editing){
    const target=document.getElementById("awaed-privacy-controls");
    return target?createPortal(<button type="button" className="text-start text-sm underline" onClick={()=>setEditing(true)}>{en?"Privacy preferences":"تفضيلات الخصوصية"}</button>,target):null;
  }
  if(adsChoice==="snap-tiktok-v2"&&!qa&&!editing)return <aside className="fixed bottom-4 left-4 z-50 w-[calc(100%_-_2rem)] max-w-xs rounded-xl border border-[#DEE4E8] bg-white p-3 text-sm text-[#042A46] shadow" dir={en?"ltr":"rtl"} aria-label={en?"Privacy preferences":"تفضيلات الخصوصية"}>
    <p className="font-bold">{en?"Help us improve your experience":"ساعدنا نجعل التجربة أفضل"}</p>
    <p className="mt-1 text-xs leading-relaxed">{en?"Analytics and ad measurement (Google, Snapchat, TikTok).":"الإحصاءات وقياس الإعلانات (Google، سناب، تيك توك)."} <a className="underline underline-offset-2" href={en?"/en/legal/privacy":"/ar/legal/privacy"}>{en?"Privacy policy":"الخصوصية"}</a></p>
    <div className="mt-2 grid grid-cols-2 gap-2"><button type="button" onClick={()=>choose(adsChoice)} className="rounded-lg border border-[#042A46] bg-[#042A46] px-3 py-2 font-bold text-white">{en?"Accept":"موافق"}</button><button type="button" onClick={()=>choose("no")} className="rounded-lg border border-[#042A46] bg-white px-3 py-2 font-bold">{en?"Decline":"رفض"}</button></div>
  </aside>;
  return <aside className="fixed bottom-4 left-4 z-50 max-w-xs rounded-lg border bg-white p-3 text-sm text-black shadow" dir={en?"ltr":"rtl"}>
    {choice==="unset"||editing?<><p>{en?"Optional privacy preferences":"تفضيلات الخصوصية الاختيارية"}</p><p className="mt-1 text-xs">{en?"Analytics measures website use. Advertising measures campaign conversions through Snapchat and TikTok. You can decline or change your choice anytime.":"تساعدنا الإحصاءات على قياس استخدام الموقع، ويساعد التتبع الإعلاني على قياس الحملات وقد يخصص الإعلانات عبر Google وسناب وتيك توك. يمكنك الرفض أو تعديل اختيارك في أي وقت."}</p>{adsChoice==="snap-tiktok-v2"&&!qa&&<p className="mt-1 text-xs">{en?"Advertising consent also permits first/last campaign attribution, click identifiers and a 90-day first-party cookie. It does not authorize contact-data sharing with ad platforms.":"تشمل موافقة الإعلانات أيضًا حفظ مصدر الزيارة الأول والأخير ومعرّفات النقرات وملف ارتباط لمدة 90 يومًا. ولا تشمل مشاركة بيانات التواصل مع منصات الإعلانات."}</p>}<div className="mt-2 flex flex-wrap gap-3"><button type="button" onClick={()=>choose("yes")}>{en?"Analytics only":"الإحصاءات فقط"}</button><button type="button" onClick={()=>choose(qa?"all":adsChoice)}>{en?"Analytics and advertising":"الإحصاءات والإعلانات"}</button><button type="button" onClick={()=>choose("no")}>{en?"Decline":"رفض الكل"}</button></div></>:<button type="button" onClick={()=>setEditing(true)}>{en?"Privacy preferences":"تفضيلات الخصوصية"}</button>}
  </aside>;
}
