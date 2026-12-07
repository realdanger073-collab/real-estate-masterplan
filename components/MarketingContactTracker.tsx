"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import {isWebsiteAnalyticsPath} from "@/lib/website-analytics";
function consent(){return document.cookie.split(";").some(v=>v.trim()==="awaed_campaign_consent=1");}
export function trackCampaignContact(kind:"whatsapp"|"phone"){
 if(typeof document==="undefined"||!consent()||!isWebsiteAnalyticsPath(location.pathname))return;
 void fetch("/api/campaign-contact",{method:"POST",body:kind,keepalive:true,credentials:"same-origin"}).catch(()=>{});
}
export function MarketingContactTracker({enabled}:{enabled:boolean}){
 const path=usePathname(),[allowed,setAllowed]=useState(false),[busy,setBusy]=useState(false);
 const publicPage=isWebsiteAnalyticsPath(path??"");
 useEffect(()=>{if(!enabled)return;const sync=()=>setAllowed(consent());sync();window.addEventListener("pageshow",sync);window.addEventListener("focus",sync);return()=>{window.removeEventListener("pageshow",sync);window.removeEventListener("focus",sync);};},[enabled,path]);
 useEffect(()=>{
 if(!enabled||!publicPage||!allowed)return;
 const click=(event:MouseEvent)=>{
 const a=event.target instanceof Element?event.target.closest<HTMLAnchorElement>("a[href]"):null;
 if(!a)return;
 try{const u=new URL(a.href,location.href);if(u.protocol==="tel:")trackCampaignContact("phone");
 else if(u.protocol==="https:"&&["wa.me","api.whatsapp.com","web.whatsapp.com"].includes(u.hostname))trackCampaignContact("whatsapp");}catch{}
 };
 document.addEventListener("click",click,true);return()=>document.removeEventListener("click",click,true);
 },[enabled,publicPage,allowed]);
 if(!enabled||!publicPage||!allowed)return null;
 return <button type="button" disabled={busy} className="fixed bottom-4 right-4 z-40 rounded-lg border bg-white px-3 py-2 text-xs text-ink shadow" onClick={async()=>{setBusy(true);try{const r=await fetch("/api/campaign-contact",{method:"POST",body:"withdraw",credentials:"same-origin"});if(r.ok&&!consent())setAllowed(false);}finally{setBusy(false);}}}>{path?.startsWith("/en")?"Withdraw campaign measurement consent":"إلغاء تتبع مصدر الإعلان"}</button>;
}
