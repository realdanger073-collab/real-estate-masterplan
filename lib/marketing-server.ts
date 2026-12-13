import "server-only";
import { cookies } from "next/headers";
import { leadAttributionFromForm } from "@/lib/website-analytics";
import { randomUUID } from "node:crypto";
import { salesService,salesServiceKey } from "@/lib/supabase/sales-service";
import { attributionSeconds,campaignCookie,campaignConsentMarker,campaignCode,createAttribution,readAttribution,visitorKey,validDestination,marketingEnabled } from "@/lib/marketing-policy";
export function isCampaignFixture(){return process.env.NODE_ENV==="development"&&process.env.AWAED_CAMPAIGN_FIXTURE==="1"&&process.env.NEXT_PUBLIC_SITE_URL==="http://127.0.0.1:13100"&&process.env.NEXT_PUBLIC_SUPABASE_URL==="http://127.0.0.1:13912";}
export function campaignPreviewEnabled(){return isCampaignFixture()||(marketingEnabled(process.env.NEXT_PUBLIC_SITE_URL,process.env.NEXT_PUBLIC_SUPABASE_URL) && Boolean(salesServiceKey()) && (process.env.AWAED_RECOVERY_SIGNING_KEY?.length??0)>=32);}
function secret(){return process.env.AWAED_RECOVERY_SIGNING_KEY??"";}
const cookieOptions={path:"/",secure:!isCampaignFixture(),sameSite:"lax" as const,maxAge:attributionSeconds};
export async function clearCampaignConsent(){
 const jar=await cookies();
 jar.set(campaignCookie,"",{...cookieOptions,httpOnly:true,maxAge:0});
 jar.set(campaignConsentMarker,"",{...cookieOptions,maxAge:0});
}
export async function findCampaign(code:string){
 if(!campaignPreviewEnabled()||!campaignCode.test(code))return null;
 const {data,error}=await salesService().from("marketing_campaigns").select("id,code,destination").eq("code",code).eq("active",true).maybeSingle();
 if(error||!data||!validDestination(data.destination))return null;
 return data as {id:string;code:string;destination:string};
}
export async function recordCampaignConsent(campaign:{id:string}){
 const key=secret();if(key.length<32)throw new Error("Campaign signer unavailable");
 const jar=await cookies(),previous=readAttribution(key,jar.get(campaignCookie)?.value);
 const browser=previous?.browser??randomUUID(), digest=visitorKey(key,campaign.id,browser),db=salesService();
 const {error}=await db.from("marketing_visits").upsert({campaign_id:campaign.id,visitor_key:digest},{onConflict:"campaign_id,visitor_key",ignoreDuplicates:true});
 if(error)throw new Error("Campaign visit failed");
 const {data,error:lookup}=await db.from("marketing_visits").select("id").eq("campaign_id",campaign.id).eq("visitor_key",digest).single();
 if(lookup||!data)throw new Error("Campaign visit unavailable");
 jar.set(campaignCookie,createAttribution(key,data.id,browser),{...cookieOptions,httpOnly:true});
 jar.set(campaignConsentMarker,"1",cookieOptions);
}
export async function marketingVisitId():Promise<string|null>{
 if(!campaignPreviewEnabled())return null;
 try{return readAttribution(secret(),(await cookies()).get(campaignCookie)?.value)?.visit??null;}catch{return null;}
}
export async function marketingLeadFields(form?: FormData){
 const id=await marketingVisitId();
 const attribution = form && (isCampaignFixture() || marketingEnabled(process.env.NEXT_PUBLIC_SITE_URL,process.env.NEXT_PUBLIC_SUPABASE_URL)) ? leadAttributionFromForm(form) : null;
 return {...(id ? {marketing_visit_id:id} : {}), ...(attribution ?? {})};
}
export async function markCampaignContact(kind:"whatsapp"|"phone"){
 const id=await marketingVisitId();if(!id)return;
 const column=kind==="whatsapp"?"whatsapp_at":"phone_at";
 const {error}=await salesService().from("marketing_visits").update({[column]:new Date().toISOString()}).eq("id",id).is(column,null);
 if(error)throw new Error("Campaign contact failed");
}
