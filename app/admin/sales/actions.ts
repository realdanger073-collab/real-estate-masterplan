"use server";
import { requireAdmin } from "@/lib/supabase/admin";
import { getPublicPlan, getTransactionRates } from "@/lib/public-plan";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
export async function createQuote(form: FormData) {
  const {supabase,user}=await requireAdmin();
  const ids=Array.from(new Set(form.getAll("plot").map(String)));
  const days=Number(form.get("days"));
  if(!ids.length || ids.length>20 || !Number.isInteger(days)||days<1||days>90) throw new Error("Invalid quote selection");
  const {parcels,unavailable}=await getPublicPlan();
  const plots=ids.map(id=>parcels.find(p=>p.id===id));
  if(unavailable || plots.some(p=>!p||p.status!=="available"||!p.geometry||!Number.isFinite(p.area_m2)||p.area_m2<=0||p.price===null||!Number.isFinite(p.price)||p.price<=0)) throw new Error("Only available, verified and priced plots can be quoted");
  const rates=await getTransactionRates();
  if(rates.brokerage===null||rates.vat===null||rates.transfer===null) throw new Error("Configure transaction rates first");
  const items=plots.flatMap(p=>p?[{id:p.id,project:p.project_key,plot:p.plot_number,block:p.block_number,area:p.area_m2,price:p.price!}]:[]);
  const round=(n:number)=>Math.round(n*100)/100;
  const subtotal=round(items.reduce((s,p)=>s+p.price,0));
  const brokerage=round(subtotal*rates.brokerage/100);
  const vat=round(brokerage*rates.vat/100);
  const transfer=round(subtotal*rates.transfer/100);
  const id=randomUUID();
  const issued=new Date();
  const value={id,items,rates,subtotal,brokerage,vat,transfer,total:round(subtotal+brokerage+vat+transfer),issued:issued.toISOString(),expires:new Date(issued.getTime()+days*86400000).toISOString(),employee:user.email??""};
  const {error}=await supabase.from("project_content").insert({key:"sales-quote:"+id,value,updated_by:user.id});
  if(error) throw new Error("Could not save quote");
  redirect("/admin/sales/"+id);
}
