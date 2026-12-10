"use client";
import {createPortal} from "react-dom";
import {useEffect,useState} from "react";
import {usePathname,useSearchParams} from "next/navigation";
import {chooseCampaignConsent} from "@/app/actions/campaign-consent";
import {isWebsiteAnalyticsPath} from "@/lib/website-analytics";
function consent(){return document.cookie.split(";").some(v=>v.trim()==="awaed_campaign_consent=1");}
export function trackCampaignContact(kind:"whatsapp"|"phone"){
 if(typeof document==="undefined"||!consent()||!isWebsiteAnalyticsPath(location.pathname))return;
 void fetch("/api/campaign-contact",{method:"POST",body:kind,keepalive:true,credentials:"same-origin"}).catch(()=>{});
}
export function MarketingContactTracker({enabled}:{enabled:boolean}){
 const path=usePathname(),search=useSearchParams(),[allowed,setAllowed]=useState(false),[busy,setBusy]=useState(false),[failed,setFailed]=useState(false);
 const raw=search.get("campaign_ref");const code=raw&&/^[a-f0-9]{16}$/.test(raw)?raw:null;
 const en=path?.startsWith("/en");
 async function choose(choice:"yes"|"no"){
  if(!code||busy)return;setBusy(true);setFailed(false);
  try{const ok=await chooseCampaignConsent(code,choice);if(!ok){setAllowed(consent());setFailed(true);return;}
   setAllowed(consent());const url=new URL(location.href);url.searchParams.delete("campaign_ref");history.replaceState(null,"",url.pathname+url.search+url.hash);
  }catch{setFailed(true);}finally{setBusy(false);}
 }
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
 if(!enabled||!publicPage)return null;
 if(code)return <aside data-testid="campaign-consent-banner" aria-label={en?"Campaign measurement":"\u0642\u064a\u0627\u0633 \u0645\u0635\u062f\u0631 \u0627\u0644\u0632\u064a\u0627\u0631\u0629"} dir={en?"ltr":"rtl"} className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-md rounded-xl border border-[#DCE5EB] border-t-4 border-t-[#F7CE1C] bg-white p-3 text-sm text-ink shadow-xl sm:inset-x-auto sm:right-4 sm:mx-0"><p className="font-bold">{en?"Help us measure this ad":"\u0633\u0627\u0639\u062f\u0646\u0627 \u0641\u064a \u0642\u064a\u0627\u0633 \u0627\u0644\u0625\u0639\u0644\u0627\u0646"}</p><p className="mt-1 text-xs leading-relaxed">{en?"Allow a random browser code for 7 days to link this visit to enquiries and contact clicks. Optional; withdraw anytime.":"\u0628\u0645\u0648\u0627\u0641\u0642\u062a\u0643 \u0646\u062d\u0641\u0638 \u0631\u0645\u0632\u064b\u0627 \u0639\u0634\u0648\u0627\u0626\u064a\u064b\u0627 \u0644\u0645\u062f\u0629 7 \u0623\u064a\u0627\u0645 \u0644\u0631\u0628\u0637 \u0645\u0635\u062f\u0631 \u0632\u064a\u0627\u0631\u062a\u0643 \u0628\u0637\u0644\u0628\u0627\u062a\u0643 \u0648\u0636\u063a\u0637\u0627\u062a \u0627\u0644\u062a\u0648\u0627\u0635\u0644. \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629 \u0627\u062e\u062a\u064a\u0627\u0631\u064a\u0629 \u0648\u064a\u0645\u0643\u0646 \u0625\u0644\u063a\u0627\u0624\u0647\u0627."}</p>{failed&&<p role="alert" className="mt-1 text-xs text-red-700">{en?"Could not save choice. Try again or decline.":"\u062a\u0639\u0630\u0631 \u062d\u0641\u0638 \u0627\u0644\u062e\u064a\u0627\u0631. \u062d\u0627\u0648\u0644 \u0645\u062c\u062f\u062f\u064b\u0627."}</p>}<div className="mt-2 flex gap-2"><button type="button" disabled={busy} onClick={()=>void choose("yes")} aria-label={en?"Accept & continue":"\u0645\u0648\u0627\u0641\u0642\u0629 / Accept & continue"} className="flex-1 rounded-lg bg-[#042A46] px-3 py-2 font-bold text-white">{en?"Accept":"\u0645\u0648\u0627\u0641\u0642\u0629"}</button><button type="button" disabled={busy} onClick={()=>void choose("no")} aria-label={en?"Continue without tracking":"\u0645\u062a\u0627\u0628\u0639\u0629 \u062f\u0648\u0646 \u062a\u062a\u0628\u0639 / Continue without tracking"} className="flex-1 rounded-lg border border-[#042A46] px-3 py-2 font-bold">{en?"Decline":"\u0628\u062f\u0648\u0646 \u062a\u062a\u0628\u0639"}</button></div></aside>;
 if(!allowed)return null;
 const target=document.getElementById("awaed-privacy-controls");if(!target)return null;
 return createPortal(<button type="button" disabled={busy} className="text-start text-sm underline underline-offset-4 hover:text-[#F7CE1C]" onClick={async()=>{setBusy(true);try{const r=await fetch("/api/campaign-contact",{method:"POST",body:"withdraw",credentials:"same-origin"});if(r.ok&&!consent())setAllowed(false);}finally{setBusy(false);}}}>{path?.startsWith("/en")?"Withdraw campaign measurement consent":"إلغاء تتبع مصدر الإعلان"}</button>,target);
}
