// A deliberately content-free, opt-in browser QA harness. Never accept customer data.
export const qaHarnessOrigin = "https://awaed-real-estate-preview.realdanger073.workers.dev";
export const qaHarnessPath = "/api/qa/tracking";
export const qaHarnessSessionKey = "awaed-preview-tracking-qa";
export const qaHarnessApprovalKey = "awaed-qa-approved-test-query";
export const qaHarnessContainer = "GTM-TPVF7CTZ";
const uuid = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
// Accept only the observed Snap test parameter names and conservative UUID values.
// No encodings, duplicates, unknown keys, click-ID-only links or arbitrary free text.
const snapQueryPattern = `^\\?(?:ScTestModeId=${uuid}(?:&ScCid=${uuid})?|ScCid=${uuid}&ScTestModeId=${uuid})$`;
// Only the observed TikTok QA pixel and 10-digit test timestamp are accepted.
const tiktokQueryPattern = "^\\?tt_test_id=DCCAV3JC77U78T2B0C10_[1-9][0-9]{9}$";
export type QaHarnessMode = "clean" | "snap" | "tiktok";
export function qaHarnessMode(raw: string, buildOrigin: string | undefined, flag: string | undefined): QaHarnessMode | null {
  if (buildOrigin !== qaHarnessOrigin || flag !== "1") return null;
  try {
    const u = new URL(raw);
    if (u.origin !== qaHarnessOrigin || u.pathname !== qaHarnessPath || u.username || u.password || u.hash || raw.length > 512) return null;
    if (!u.search) return "clean";
    if (new RegExp(snapQueryPattern).test(u.search)) return "snap";
    if (new RegExp(tiktokQueryPattern).test(u.search)) return "tiktok";
    return null;
  } catch { return null; }
}

// Only static constants are inserted into HTML. Incoming parameters are never rendered.
export function qaHarnessHtml(mode: QaHarnessMode): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>Awaed isolated tracking QA</title></head><body>
<h1>Awaed — isolated tracking QA</h1>
<p>Internal synthetic browser test only. Use a fresh isolated browser context, not a customer session. No CRM, real contact links, forms, campaign links, or customer data.</p>
<p>Test mode: ${mode === "snap" ? "Snap Test Events" : mode === "tiktok" ? "TikTok Test Events" : "Clean URL (Tag Assistant)"}. The operator must explicitly enable the QA session and approve the exact test URL in session storage before selecting consent. Use the official vendor test session and isolate the other vendor's network traffic when testing one platform.</p>
<p id="state" role="status">Not started. All tracking is off.</p>
<button type="button" id="analytics">Analytics only</button> <button type="button" id="advertising">Analytics and advertising</button> <button type="button" id="decline">Decline / stop test</button>
<hr><button type="button" id="lead" disabled>Test lead</button> <button type="button" id="whatsapp" disabled>Test WhatsApp</button> <button type="button" id="phone" disabled>Test phone</button>
<script>
(function(){
  'use strict';
  const origin=${JSON.stringify(qaHarnessOrigin)}, path=${JSON.stringify(qaHarnessPath)}, mode=${JSON.stringify(mode)}, sessionKey=${JSON.stringify(qaHarnessSessionKey)}, approvalKey=${JSON.stringify(qaHarnessApprovalKey)}, container=${JSON.stringify(qaHarnessContainer)}, snapPattern=new RegExp(${JSON.stringify(snapQueryPattern)}),tiktokPattern=new RegExp(${JSON.stringify(tiktokQueryPattern)});
  const key='awaed-analytics-consent', neutral=origin+path;
  const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  const analytics={...denied,analytics_storage:'granted'};
  const ads={...analytics,ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'};
  const actions=[['lead','awaed_generate_lead'],['whatsapp','awaed_whatsapp_click'],['phone','awaed_phone_click']];
  const state=document.getElementById('state');
  const cleanReferrers=new Set(['',neutral,'https://tagassistant.google.com/','https://ads.snapchat.com/','https://ads.tiktok.com/']);
  let started=false,choice=null,adsReady=false,stopping=false;
  const sent=new Set();
  function gate(){try{
    const query=location.search;
    return window.top===window&&location.origin===origin&&location.pathname===path&&!location.hash&&cleanReferrers.has(document.referrer)&&
      (mode==='clean'?!query:mode==='snap'?snapPattern.test(query):mode==='tiktok'&&tiktokPattern.test(query))&&sessionStorage.getItem(sessionKey)==='1'&&sessionStorage.getItem(approvalKey)===(query||'clean');
  }catch{return false;}}
  function setStatus(message){state.textContent=message;}
  function syncButtons(){for(const [id,event] of actions)document.getElementById(id).disabled=!adsReady||sent.has(event)||stopping;}
  function event(name){window.dataLayer.push({event:name,awaed_page_location:neutral,awaed_page_referrer:''});}
  function revoke(){
    if(stopping)return;stopping=true;adsReady=false;syncButtons();
    try{window.gtag?.('consent','update',denied);}catch{}
    try{if(started&&localStorage.getItem(key)===choice)localStorage.setItem(key,'no');sessionStorage.removeItem(sessionKey);sessionStorage.removeItem(approvalKey);}catch{}
    setStatus('Test stopped. Tracking disabled.');
    if(started||location.search)location.replace(neutral);
  }
  function choose(next){
    if(stopping)return;
    if(!gate()){setStatus('Blocked: unapproved QA session, URL or referrer.');return;}
    try{
      if(!started){
        const previous=localStorage.getItem(key);
        // Never silently reuse or overwrite another session's affirmative consent.
        if(previous!==null&&previous!=='no'){setStatus('Blocked: use a fresh isolated browser context.');return;}
        if(document.getElementById('awaed-gtm')||window.dataLayer||window.gtag){setStatus('Blocked: existing analytics runtime.');return;}
        localStorage.setItem(key,next);choice=next;
        window.dataLayer=[];window.gtag=function(){window.dataLayer.push(arguments);};
        window.gtag('consent','default',denied);window.gtag('consent','update',next==='all'?ads:analytics);
        window.dataLayer.push({awaed_page_location:neutral,awaed_page_referrer:''});
        window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
        event('awaed_analytics_ready');
        if(next==='all'){adsReady=true;event('awaed_ads_ready');}
        event('awaed_page_view');
        const script=document.createElement('script');script.id='awaed-gtm';script.async=true;script.referrerPolicy='no-referrer';
        script.src='https://www.googletagmanager.com/gtm.js?id='+container;
        script.onerror=()=>setStatus('Test container failed to load. No approval inferred.');
        started=true;document.head.appendChild(script);
      }else if(choice!==next){
        if(choice==='all'&&next!=='all'){revoke();return;}
        localStorage.setItem(key,next);choice=next;window.gtag('consent','update',ads);
        if(!adsReady){adsReady=true;event('awaed_ads_ready');}
      }
      setStatus(next==='all'?'Advertising QA enabled. Receipt is not yet verified.':'Analytics-only QA enabled. Advertising events blocked.');syncButtons();
    }catch{revoke();}
  }
  document.getElementById('analytics').addEventListener('click',()=>choose('yes'));
  document.getElementById('advertising').addEventListener('click',()=>choose('all'));
  document.getElementById('decline').addEventListener('click',revoke);
  for(const [id,eventName] of actions)document.getElementById(id).addEventListener('click',()=>{
    if(stopping||!started||!adsReady||sent.has(eventName))return;
    try{if(!gate()||localStorage.getItem(key)!=='all'){revoke();return;}}catch{revoke();return;}
    sent.add(eventName);event(eventName);syncButtons();
  });
  window.addEventListener('storage',e=>{if(started&&(e.key===key||e.key===null)){try{if(localStorage.getItem(key)!==choice)revoke();}catch{revoke();}}});
  window.addEventListener('hashchange',()=>{if(started)revoke();});
  window.addEventListener('popstate',()=>{if(started&&!gate())revoke();});
  window.addEventListener('pageshow',e=>{if(e.persisted&&started)revoke();});
  window.addEventListener('pagehide',()=>{if(!started)return;try{if(localStorage.getItem(key)===choice)localStorage.setItem(key,'no');sessionStorage.removeItem(sessionKey);sessionStorage.removeItem(approvalKey);}catch{}});
})();
</script></body></html>`;
}
