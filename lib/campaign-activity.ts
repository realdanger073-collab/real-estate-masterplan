import "server-only";
import type { requireAdmin } from "@/lib/supabase/admin";
type Client=Awaited<ReturnType<typeof requireAdmin>>["supabase"];
export type Activity={visits:number;whatsapp:number;phone:number;leads:number;last:string|null};
const empty=():Activity=>({visits:0,whatsapp:0,phone:0,leads:0,last:null});
export function riyadhWindow(now=new Date(),days=1){
 const date=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Riyadh",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
 const start=new Date(date+"T00:00:00+03:00"); start.setUTCDate(start.getUTCDate()-days+1);
 return {start:start.toISOString(),end:now.toISOString(),date};
}
export async function getCampaignActivity(db:Client,ids:string[],days:number){
 if(ids.length>100)throw new Error("Activity exceeds report limit");
 const window=riyadhWindow(new Date(),days);
 const result=new Map(ids.map(id=>[id,empty()]));
 // Use existing admin RLS and exact counts: no visitor identifiers returned to UI.
 await Promise.all(ids.map(async id=>{
 const count=async (column:"created_at"|"whatsapp_at"|"phone_at")=>{
  const r=await db.from("marketing_visits").select("id",{head:true,count:"exact"}).eq("campaign_id",id).gte(column,window.start).lte(column,window.end);
  if(r.error||r.count===null)throw new Error("Activity unavailable"); return r.count;
 };
 const [visits,whatsapp,phone,last]=await Promise.all([count("created_at"),count("whatsapp_at"),count("phone_at"),db.from("marketing_visits").select("created_at").eq("campaign_id",id).order("created_at",{ascending:false}).limit(1)]);
 if(last.error)throw new Error("Activity unavailable");
 result.set(id,{visits,whatsapp,phone,leads:0,last:last.data?.[0]?.created_at??null});
 }));
 // Read only IDs for requests created during the period, including those from older visits.
 for(const table of ["inquiries","customer_requests"] as const){
  for(let offset=0;offset<10000;offset+=500){
   const {data,error}=await db.from(table).select("id,marketing_visit_id").gte("created_at",window.start).lte("created_at",window.end).order("id",{ascending:true}).range(offset,offset+499);
   if(error||!data)throw new Error("Lead activity unavailable");
   const visitIds=[...new Set(data.map(r=>r.marketing_visit_id).filter(Boolean))];
   if(visitIds.length){
    const v=await db.from("marketing_visits").select("id,campaign_id").in("id",visitIds);
    if(v.error||!v.data)throw new Error("Lead activity unavailable");
    const lookup=new Map(v.data.map(r=>[r.id,r.campaign_id]));
    for(const row of data){const a=result.get(lookup.get(row.marketing_visit_id));if(a)a.leads++;}
   }
   if(data.length<500)break;
   if(offset===9500)throw new Error("Lead activity limit exceeded");
  }
 }
 return {window,rows:result};
}
