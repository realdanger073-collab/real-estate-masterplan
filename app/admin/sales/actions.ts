"use server";
import { requireSales } from "@/lib/supabase/sales-auth";
import { salesService } from "@/lib/supabase/sales-service";
import { getPublicPlan, getTransactionRates } from "@/lib/public-plan";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
export async function createQuote(form: FormData) {
  const {supabase,user,isAdmin}=await requireSales();
  const customer=String(form.get("customer")??"").trim();
  if(!customer||customer.length>120||/[\u0000-\u001f\u007f]/.test(customer)) throw new Error("Invalid customer name");
  const phone=String(form.get("phone")??"").trim();
  if(!/^\+?[0-9][0-9 ()-]{7,19}$/.test(phone)||phone.replace(/\D/g,"").length<8||phone.replace(/\D/g,"").length>15) throw new Error("Invalid customer phone");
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
  const value={id,customer,phone,items,rates,subtotal,brokerage,vat,transfer,total:round(subtotal+brokerage+vat+transfer),issued:issued.toISOString(),expires:new Date(issued.getTime()+days*86400000).toISOString(),employee:user.email??""};
  const writer=isAdmin?supabase:salesService();
  if(!isAdmin){const member=await writer.from("sales_members").select("active").eq("user_id",user.id).maybeSingle();if(member.error||!member.data?.active)throw new Error("Sales membership inactive");}
  const {error}=await writer.from("project_content").insert({key:"sales-quote:"+id,value,updated_by:user.id});
  if(error) throw new Error("Could not save quote");
  redirect("/admin/sales/"+id);
}
