import { advanceTouch, checkedState, observedTouch, touchConsent, touchCookie, type TouchState } from "@/lib/lead-touch";
const storageKey="awaed-lead-touch-v2";
const consentKey="awaed-analytics-consent";
function fixture(){return process.env.NODE_ENV==="development"&&process.env.NEXT_PUBLIC_SITE_URL==="http://127.0.0.1:13100"&&process.env.NEXT_PUBLIC_SUPABASE_URL==="http://127.0.0.1:13912";}
function enabled(){return process.env.NEXT_PUBLIC_AWAED_LEAD_TOUCH_V2==="1";}
function cookieValue(){try{return document.cookie.split("; ").find(x=>x.startsWith(touchCookie+"="))?.slice(touchCookie.length+1)??null;}catch{return null;}}
function sessionValue(){try{return sessionStorage.getItem(storageKey);}catch{return null;}}
export function clearLeadTouch(){
 try{sessionStorage.removeItem(storageKey);}catch{}
 try{document.cookie=touchCookie+"=; Path=/; Max-Age=0; SameSite=Lax"+(fixture()?"":"; Secure");}catch{}
}
export function captureLeadTouch():TouchState|null{
 if(!enabled()||typeof window==="undefined")return null;
 try{
  if(localStorage.getItem(consentKey)!==touchConsent){clearLeadTouch();return null;}
  const now=Date.now(),observed=observedTouch(location.href,navigator.userAgent,document.referrer,now,fixture());
  if(!observed)return null;
  let previous:TouchState|null=null;
  for(const raw of [cookieValue(),sessionValue()]){if(!raw)continue;try{previous=checkedState(JSON.parse(decodeURIComponent(raw)),now,fixture());if(previous)break;}catch{}}
  const next=advanceTouch(previous,observed,now),encoded=encodeURIComponent(JSON.stringify(next));
  if(encoded.length>3500)return null;
  try{sessionStorage.setItem(storageKey,encoded);}catch{}
  try{document.cookie=touchCookie+"="+encoded+"; Path=/; Max-Age="+Math.max(1,Math.floor((next.expires-now)/1000))+"; SameSite=Lax"+(fixture()?"":"; Secure");}catch{}
  return next;
 }catch{return null;}
}
export function attachLeadTouch(form:FormData){
 form.delete("lead_touch");
 const state=captureLeadTouch();
 if(state){form.set("lead_touch",JSON.stringify(state));form.set("marketing_attribution_consent",touchConsent);}
}
