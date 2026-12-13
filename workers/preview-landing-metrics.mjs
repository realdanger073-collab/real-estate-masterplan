// Only fixed public document routes. No visitor identifiers, UA, IP, raw URLs or campaign parameters.
const origin="https://awaed-real-estate-preview.realdanger073.workers.dev";
const groups=new Map([
 ["/doha","doha"],["/ar/projects/doha-hills","doha"],["/en/projects/doha-hills","doha"],
 ["/ar","home"],["/en","home"],["/doha_pdf","doha_pdf"]
]);
export const landingGroups=["doha","home","doha_pdf"];
export function landingGroup(request){
 if(request.method!=="GET")return null;
 const url=new URL(request.url);
 if(url.origin!==origin||!request.headers.get("accept")?.includes("text/html"))return null;
 if(["rsc","next-action","next-router-prefetch","next-router-state-tree","next-router-segment-prefetch","authorization","range"].some(h=>request.headers.has(h)))return null;
 if(/prefetch|prerender/i.test((request.headers.get("purpose")??"")+" "+(request.headers.get("sec-purpose")??"")))return null;
 const destination=request.headers.get("sec-fetch-dest");
 if(destination&&destination!=="document")return null;
 return groups.get(url.pathname.replace(/\/$/,""))??null;
}
export function recordLanding(request,response,env,ctx){
 const group=landingGroup(request);
 if(!group||!env.PREVIEW_LANDING_METRICS)return;
 // Never delay or fail the page. Store counts for server document responses, not unique visitors.
 try {
  const task=env.PREVIEW_LANDING_METRICS.getByName("landing-counts").record(group,response.status>=200&&response.status<300?"ok":response.status>=500?"error":"other");
  ctx.waitUntil(task.catch(()=>{}));
 }catch{}
}
