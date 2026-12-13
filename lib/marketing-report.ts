import "server-only";
import { leadAttributionLabel } from "@/lib/website-analytics";
import type {requireAdmin} from "@/lib/supabase/admin";
import {campaignPreviewEnabled} from "@/lib/marketing-server";
import {platforms} from "@/lib/marketing-policy";
type Client=Awaited<ReturnType<typeof requireAdmin>>["supabase"];
export type CampaignReport={id:string;code:string;influencer:string;platform:keyof typeof platforms;destination:string;cost_sar:number;scheduled_on:string|null;active:boolean;visitors:number;whatsapp:number;phone:number;inquiries:number;requests:number;converted:number};
export async function getCampaignReport(db:Client):Promise<CampaignReport[]>{
 if(!campaignPreviewEnabled())return [];
 const rows:CampaignReport[]=[];
 for(let start=0;start<5000;start+=500){
   const {data,error}=await db.rpc("marketing_campaign_report").range(start,start+499);
   if(error||!Array.isArray(data))throw new Error("Campaign report unavailable");
   rows.push(...data as CampaignReport[]);
   if(data.length<500)return rows;
 }
 throw new Error("Report exceeds export limit");
}
export async function marketingSourceNames(db:Client,table:"inquiries"|"customer_requests",ids:string[]){
 const output=new Map<string,string>();if(!campaignPreviewEnabled()||!ids.length)return output;
 const {data:leads,error}=await db.from(table).select("id,marketing_visit_id,utm_source,utm_medium,utm_campaign,utm_content").in("id",ids);
 if(error)throw new Error("Attribution lookup failed");
 for(const lead of leads??[]){const label=leadAttributionLabel(lead);if(label)output.set(lead.id,"UTM: "+label);}
 const visitIds=[...new Set((leads??[]).map(x=>x.marketing_visit_id).filter(Boolean))];
 if(!visitIds.length)return output;
 const {data:visits,error:ve}=await db.from("marketing_visits").select("id,campaign_id").in("id",visitIds);
 if(ve)throw new Error("Attribution lookup failed");
 const campaignIds=[...new Set((visits??[]).map(x=>x.campaign_id))];
 if(!campaignIds.length)return output;
 const {data:campaigns,error:ce}=await db.from("marketing_campaigns").select("id,influencer,platform").in("id",campaignIds);
 if(ce)throw new Error("Attribution lookup failed");
 const byCampaign=new Map((campaigns??[]).map(x=>[x.id,x.influencer+" · "+(platforms[x.platform as keyof typeof platforms]??x.platform)]));
 const byVisit=new Map((visits??[]).map(x=>[x.id,byCampaign.get(x.campaign_id)]));
 for(const l of leads??[]){const label=byVisit.get(l.marketing_visit_id);if(label){const utm=output.get(l.id);output.set(l.id,utm?utm+" | "+label:label);}}
 return output;
}
