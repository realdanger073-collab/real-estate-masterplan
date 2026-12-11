import { companyOffice } from "@/lib/company-identity";
import { createPublicClient } from "@/lib/supabase/server";
import { filterPublicServices, serviceTextLanguage, serviceWhatsAppLabel, type PublicService } from "@/lib/public-service-copy";
import { SalesWhatsApp } from "./SalesWhatsApp";
import { salesContacts } from "@/lib/sales-contacts";

export async function CompanyServices({locale,initialServices}:{locale:string;initialServices?:PublicService[]}) {
 const ar=locale==="ar";
 const language=ar?"ar":"en";
 let services=initialServices??[];
 if(initialServices===undefined&&process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY){
  try{const supabase=createPublicClient();const {data}=await supabase.from("services").select("id,title,description").eq("is_published",true).order("sort_order").order("created_at");services=filterPublicServices((data??[]) as PublicService[]);}catch{services=[];}
 }
 const sections=ar?[
 ["الاستثمار العقاري",["فرص استثمارية في القطاع العقاري"]],
 ["التطوير العقاري",["دراسة فرص تطوير الأراضي والمشاريع العقارية"]]
 ]:[
 ["Real Estate Investment",["Real estate investment opportunities"]],
 ["Real Estate Development",["Explore land and property development opportunities"]]
 ];
 return <section id="services" className="bg-[#042A46] py-16 text-white"><div className="mx-auto awaed-shell">
 <p className="text-xs font-bold tracking-[.18em] text-[#F7CE1C]">{ar?"خدماتنا":"OUR SERVICES"}</p>
 <h2 className="mt-3 text-3xl font-light sm:text-4xl">{ar?"الاستثمار والتطوير":"Investment and development"}</h2>
 {services.length>0?<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{services.slice(0,6).map((service)=><article key={service.id} className="rounded-xl border border-white/20 bg-white/[.06] p-6 sm:p-8"><h3 lang={serviceTextLanguage(service.title)} dir="auto" className="mt-3 text-xl font-bold">{service.title}</h3><p lang={serviceTextLanguage(service.description)} dir="auto" className="mt-4 whitespace-pre-line border-t border-white/15 pt-4 text-sm leading-7 text-white/75">{service.description}</p><div className="mt-4"><SalesWhatsApp locale={ar?"ar":"en"} message={(ar?"استفسار عن خدمة: ":"Service inquiry: ")+service.title} label={serviceWhatsAppLabel(language)}/></div></article>)}</div>:
 <div className="mt-8 grid gap-4 sm:grid-cols-2">{sections.map(([title,items])=><article key={String(title)} className="rounded-xl border border-white/20 bg-white/[.06] p-6 sm:p-8"><h3 className="mt-3 text-xl font-bold">{title}</h3><ul className="mt-5 space-y-3 border-t border-white/15 pt-5">{(items as string[]).map(item=><li key={item} className="text-sm leading-7 text-white/75">• {item}</li>)}</ul><div className="mt-4"><SalesWhatsApp locale={ar?"ar":"en"} message={(ar?"استفسار عن خدمة: ":"Service inquiry: ")+String(title)} label={serviceWhatsAppLabel(language)}/></div></article>)}</div>}
 </div></section>;
}
export function ProjectLocation({locale}:{locale:string}) {
 const ar=locale==="ar";
 const contacts=salesContacts;
 return <section className="bg-[#F6F8FA] py-14"><div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
 <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
  <div><p className="text-xs font-bold tracking-[.18em] text-[#A98500]">{ar?"موقع الدوحة هيلز":"DOHA HILLS LOCATION"}</p><h2 className="mt-3 text-2xl font-bold text-[#174D70]">{ar?"حي قباء – شمال جدة":"Quba District — North Jeddah"}</h2><a href={companyOffice.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#042A46] px-4 py-2 font-bold text-white">{ar?"الاتجاهات إلى الدوحة هيلز ومكتب عوايد":"Directions to Doha Hills and Awaed office"}</a></div>
  <div className="rounded-none border border-[#DCE5EB] bg-white p-5"><p className="text-sm font-bold text-[#174D70]">{ar?"أرقام التواصل":"Sales contacts"}</p><div className="mt-3 flex flex-col gap-2" dir="ltr">{contacts.map(phone=><a key={phone} href={`tel:${phone}`} className="text-lg font-semibold tracking-wide text-[#174D70] hover:text-[#A98500]">{phone}</a>)}</div></div>
 </div>
 <div className="mt-6 flex flex-wrap gap-3 text-xs text-[#456074]"><span className="rounded-none border border-[#DCE5EB] bg-white px-4 py-2">{ar?"ترخيص الإعلان: 6201080993":"Ad license: 6201080993"}</span><span className="rounded-none border border-[#DCE5EB] bg-white px-4 py-2">{ar?"رخصة فال: 1200049021":"FAL license: 1200049021"}</span></div>
 </div></section>;
}
