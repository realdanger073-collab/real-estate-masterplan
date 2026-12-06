"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { campaignCodePattern, isCampaignPublicPath } from "@/lib/marketing-model";

const KEY="awaed-campaign-consent";
let trackingEnabled=false;
const CONSENT_COOKIE="awaed_campaign_consent";
function savedChoice():"yes"|"no"|null{
  try{
    const value=localStorage.getItem(KEY);
    return value==="yes"||value==="no"?value:null;
  }catch{return null;}
}
function consentCookie(value:"yes"|"no"){
  document.cookie=CONSENT_COOKIE+"="+value+"; Path=/; Max-Age=2592000; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"");
}
async function send(body:Record<string,string>){
  try{
    const r=await fetch("/api/marketing/event",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),keepalive:true,cache:"no-store"});
    return r.ok;
  }catch{return false;}
}
export function trackCampaignContact(kind:"whatsapp"|"call"){
  try{
    if(!trackingEnabled||!isCampaignPublicPath(location.pathname)||localStorage.getItem(KEY)!=="yes"||new URLSearchParams(location.search).has("ref"))return;
    void send({kind,id:crypto.randomUUID()});
  }catch{}
}
export function CampaignAnalytics({enabled}:{enabled:boolean}){
  const path=usePathname();
  const publicPage=isCampaignPublicPath(path??"");
  const [choice,setChoice]=useState<"yes"|"no"|null>(null);
  const [ref,setRef]=useState("");
  const [ready,setReady]=useState(false);
  const [error,setError]=useState(false);
  const event=useRef<{code:string;id:string;pending:boolean}|null>(null);
  useEffect(()=>{trackingEnabled=enabled;return()=>{trackingEnabled=false;};},[enabled]);
  useEffect(()=>{
    if(!enabled||!publicPage)return;
    const code=new URLSearchParams(location.search).get("ref");
    setRef(code&&campaignCodePattern.test(code)?code:"");
    const saved=savedChoice();
    consentCookie(saved==="yes"?"yes":"no");
    setChoice(saved);
    setReady(true);
  },[enabled,publicPage,path]);
  useEffect(()=>{
    if(!enabled)return;
    function syncConsent(){
      const saved=savedChoice();
      consentCookie(saved==="yes"?"yes":"no");
      setChoice(saved);
      if(saved!=="yes")event.current=null;
    }
    function onStorage(e:StorageEvent){
      if(e.key===KEY||e.key===null){
        syncConsent();
        if(savedChoice()!=="yes")void send({kind:"revoke"});
      }
    }
    window.addEventListener("storage",onStorage);
    window.addEventListener("pageshow",syncConsent);
    return ()=>{
      window.removeEventListener("storage",onStorage);
      window.removeEventListener("pageshow",syncConsent);
    };
  },[enabled]);
  function cleanRef(expected?:string){
    const url=new URL(location.href);
    if(expected && url.searchParams.get("ref")!==expected)return;
    url.searchParams.delete("ref");
    window.history.replaceState(window.history.state,"",url.pathname+url.search+url.hash);
    setRef("");
  }
  useEffect(()=>{
    if(!enabled||!publicPage||!ready||!ref||choice===null)return;
    if(choice==="no"){cleanRef(ref);return;}
    if(savedChoice()!=="yes" || new URLSearchParams(location.search).get("ref")!==ref)return;
    if(event.current?.code!==ref)event.current={code:ref,id:crypto.randomUUID(),pending:false};
    const current=event.current;
    if(current.pending)return;
    current.pending=true;
    void send({kind:"visit",id:current.id,code:ref}).then(ok=>{
      current.pending=false;
      // A delayed success can set the HttpOnly attribution cookie after a
      // previous revoke. Check persisted consent BEFORE discarding stale work.
      if(savedChoice()!=="yes"){
        if(ok)void send({kind:"revoke"});
        return;
      }
      if(event.current!==current)return;
      if(ok){
        cleanRef(current.code);event.current=null;setError(false);
      }else setError(true);
    }).catch(()=>setError(true));
  },[enabled,publicPage,ready,ref,choice]);
  useEffect(()=>{
    if(!enabled||!publicPage||choice!=="yes")return;
    function click(e:MouseEvent){
      if(!(e.target instanceof Element))return;
      const a=e.target.closest<HTMLAnchorElement>("a[href]");
      if(!a)return;
      try{
        const url=new URL(a.href,location.origin);
        if(url.protocol==="tel:")trackCampaignContact("call");
        else if(url.protocol==="https:"&&["wa.me","api.whatsapp.com","web.whatsapp.com"].includes(url.hostname))trackCampaignContact("whatsapp");
      }catch{}
    }
    document.addEventListener("click",click,true);
    return ()=>document.removeEventListener("click",click,true);
  },[enabled,publicPage,choice]);
  function choose(value:"yes"|"no"){
    try{localStorage.setItem(KEY,value);consentCookie(value);}catch{return;}
    setChoice(value);setError(false);
    if(value==="no"){event.current=null;void send({kind:"revoke"});if(ref)cleanRef(ref);}
  }
  if(!enabled||!publicPage||!ready||(!ref&&choice===null))return null;
  const en=path?.startsWith("/en");
  return <aside dir={en?"ltr":"rtl"} className="fixed bottom-4 right-4 z-40 max-w-xs rounded-xl border bg-white p-3 text-sm text-[#042A46] shadow-lg">
    {choice===null?<><p>{en?"Allow Awaed to measure visits and requests from this campaign? Optional, first-party analytics.":"هل تسمح لعوايد بقياس زيارات وطلبات هذه الحملة؟ إحصاءات اختيارية داخلية."}</p><div className="mt-2 flex gap-3"><button type="button" className="rounded bg-[#042A46] px-3 py-2 text-white" onClick={()=>choose("yes")}>{en?"Accept":"موافقة"}</button><button type="button" className="rounded border px-3 py-2" onClick={()=>choose("no")}>{en?"Decline":"رفض"}</button></div></>:
    <><button type="button" className="underline" onClick={()=>choose(choice==="yes"?"no":"yes")}>{choice==="yes"?(en?"Disable campaign analytics":"إيقاف إحصاءات الحملات"):(en?"Enable campaign analytics":"تفعيل إحصاءات الحملات")}</button>{error&&ref&&<p role="status" className="mt-1">{en?"Visit measurement unavailable. You can still browse.":"تعذر قياس الزيارة؛ يمكنك متابعة التصفح."}</p>}</>}
  </aside>;
}
