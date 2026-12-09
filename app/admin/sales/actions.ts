"use server";
import {getDohaPreviewEstimates} from "@/lib/doha-preview-estimates";
import { requireSales } from "@/lib/supabase/sales-auth";
import { salesService } from "@/lib/supabase/sales-service";
import { getPublicPlan } from "@/lib/public-plan";
import { approvedQuoteRates, approvedQuoteTotals } from "@/lib/quote-rates";
import { readQuoteCustomer } from "@/lib/quote-customer";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
export async function createQuote(form: FormData) {
  const {supabase,user,isAdmin}=await requireSales();
  const customerRef = String(form.get("customerRef") ?? "");
  const linked = customerRef && isAdmin ? await readQuoteCustomer(supabase, customerRef) : null;
  if (customerRef && !linked) throw new Error("Customer record could not be linked");
  const customer = linked?.name ?? String(form.get("customer") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) throw new Error("Invalid customer email");
  if(!customer||customer.length>120||/[\u0000-\u001f\u007f]/.test(customer)) throw new Error("Invalid customer name");
  const phone = String(form.get("phone") ?? "").trim();
  if(!/^\+?[0-9][0-9 ()-]{7,19}$/.test(phone)||phone.replace(/\D/g,"").length<8||phone.replace(/\D/g,"").length>15) throw new Error("Invalid customer phone");
  const ids=Array.from(new Set(form.getAll("plot").map(String)));
  const days=Number(form.get("days"));
  if(!ids.length || ids.length>20 || !Number.isInteger(days)||days<1||days>90) throw new Error("Invalid quote selection");
  const {parcels,unavailable}=await getPublicPlan();
  const estimates=await getDohaPreviewEstimates(true);
  const demo=ids.every(id=>id.startsWith("preview-"));
  const plots=ids.map(id=>parcels.find(p=>p.id===id));
  const demoItems=demo?(estimates??[]).filter(p=>ids.includes("preview-"+p.number)&&p.priceHalalas>0).map(p=>({id:"preview-"+p.number,project:"doha-hills",plot:String(p.number),block:String(p.block),area:p.area,price:p.priceHalalas/100})):[];
  if(demo&&demoItems.length!==ids.length)throw new Error("Invalid preview selection");
  if(!demo&&(unavailable || plots.some(p=>!p||p.status!=="available"||!p.geometry||!Number.isFinite(p.area_m2)||p.area_m2<=0||p.price===null||!Number.isFinite(p.price)||p.price<=0))) throw new Error("Only available, verified and priced plots can be quoted");
  // The client cannot override approved customer-facing fees.
  const rates = { ...approvedQuoteRates };
  const items=demo?demoItems:plots.flatMap(p=>p?[{id:p.id,project:p.project_key,plot:p.plot_number,block:p.block_number,area:p.area_m2,price:p.price!,image:p.cover_image_url ?? p.gallery_images?.[0] ?? null}]:[]);
  const totals = approvedQuoteTotals(items.map(({ price }) => price));
  const id=randomUUID();
  const issued=new Date();
  const value={id,demo,customer,phone,email:email || null,customerRef:linked?.reference ?? null,items,rates,...totals,issued:issued.toISOString(),expires:new Date(issued.getTime()+days*86400000).toISOString(),employee:user.email??""};
  const writer=isAdmin?supabase:salesService();
  if(!isAdmin){const member=await writer.from("sales_members").select("active").eq("user_id",user.id).maybeSingle();if(member.error||!member.data?.active)throw new Error("Sales membership inactive");}
  const {error}=await writer.from("project_content").insert({key:"sales-quote:"+id,value,updated_by:user.id});
  if(error) throw new Error("Could not save quote");
  redirect("/admin/sales/"+id);
}
