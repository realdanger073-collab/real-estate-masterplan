import { NextRequest, NextResponse } from "next/server";
import { campaignCodePattern, campaignUuidPattern } from "@/lib/marketing-model";
import { MARKETING_COOKIE, MARKETING_CONSENT_COOKIE, MARKETING_TTL, freshAttribution, lookupCampaign, marketingEnabled, readAttribution, signAttribution, writeCampaignEvent } from "@/lib/marketing-server";
import { checkMarketingRateLimit } from "@/lib/rate-limit";

const options={httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax" as const,path:"/"};
const reply=(status=200)=>NextResponse.json({ok:status===200},{status,headers:{"Cache-Control":"no-store"}});
export async function POST(request:NextRequest) {
  if(!marketingEnabled()) return reply(404);
  if(request.headers.get("origin")!==request.nextUrl.origin || !request.headers.get("content-type")?.startsWith("application/json")) return reply(403);
  try {
    if(Number(request.headers.get("content-length")??0)>1024)return reply(400);
    const raw=await request.text();
    if(raw.length>1024)return reply(400);
    let body: unknown;
    try{body=JSON.parse(raw);}catch{return reply(400);}
    if(!body || typeof body!=="object" || Array.isArray(body))return reply(400);
    const event=body as Record<string,unknown>;
    if(event.kind==="revoke"){const response=reply();response.cookies.set(MARKETING_COOKIE,"",{...options,maxAge:0});return response;}
    if(request.cookies.get(MARKETING_CONSENT_COOKIE)?.value!=="yes")return reply(403);
    if(typeof event.id!=="string" || !campaignUuidPattern.test(event.id))return reply(400);
    if(event.kind!=="visit" && event.kind!=="whatsapp" && event.kind!=="call")return reply(400);
    if(event.kind==="visit" && (typeof event.code!=="string" || !campaignCodePattern.test(event.code)))return reply(400);
    const rate=await checkMarketingRateLimit();
    if(!rate.allowed)return reply(429);
    const previous=readAttribution(request.cookies.get(MARKETING_COOKIE)?.value);
    if(event.kind==="visit"){
      if(typeof event.code!=="string" || !await lookupCampaign(event.code))return reply(404);
      const a=freshAttribution(event.code,previous,event.id);
      if(!await writeCampaignEvent(a,"visit",event.id))return reply(503);
      const response=reply();
      response.cookies.set(MARKETING_COOKIE,signAttribution(a),{...options,maxAge:MARKETING_TTL});
      return response;
    }
    if(event.kind!=="whatsapp" && event.kind!=="call")return reply(400);
    if(!previous)return reply(404);
    return reply(await writeCampaignEvent(previous,event.kind,event.id)?200:503);
  } catch {return reply(503);}
}
