"use server";
import {randomBytes} from "node:crypto";
import {notFound,redirect} from "next/navigation";
import {requireAdmin} from "@/lib/supabase/admin";
import {campaignPreviewEnabled} from "@/lib/marketing-server";
import {platforms,validDestination} from "@/lib/marketing-policy";
import {uuidPattern} from "@/lib/customer-records";
export async function saveCampaign(form:FormData){
 const {supabase}=await requireAdmin();if(!campaignPreviewEnabled())notFound();
 const id=String(form.get("id")??""),influencer=String(form.get("influencer")??"").trim(),platform=String(form.get("platform")??""),destination=String(form.get("destination")??""),cost=String(form.get("cost")??"").trim(),date=String(form.get("date")??"");
 if((id&&!uuidPattern.test(id))||influencer.length<2||influencer.length>120||/[\u0000-\u001f\u007f]/.test(influencer)||!Object.hasOwn(platforms,platform)||!validDestination(destination)||!/^\d{1,10}(?:\.\d{1,2})?$/.test(cost)|| (date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)))redirect("/admin/campaigns?result=invalid");
 const row={influencer,platform,destination,cost_sar:Number(cost),scheduled_on:date||null,active:form.get("active")==="on"};
 const result=id?await supabase.from("marketing_campaigns").update(row).eq("id",id).select("id").maybeSingle():await supabase.from("marketing_campaigns").insert({...row,code:randomBytes(8).toString("hex")}).select("id").single();
 redirect("/admin/campaigns?result="+(result.error||!result.data?"error":"saved"));
}
