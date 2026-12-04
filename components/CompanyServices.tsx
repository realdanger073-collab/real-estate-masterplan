import { createClient } from "@/lib/supabase/server";
import { SalesWhatsApp } from "./SalesWhatsApp";
import { salesContacts } from "@/lib/sales-contacts";

type ServiceRecord = { id: string; title: string; description: string };

export async function CompanyServices({locale}:{locale:string}) {
 const ar=locale==="ar";
 let services:ServiceRecord[]=[];
 if(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY){
  try{const supabase=await createClient();const {data}=await supabase.from("services").select("id,title,description").eq("is_published",true).order("sort_order").order("created_at");services=((data??[]) as ServiceRecord[]).filter(service=>!/(contracting|المقاولات|مقاولات|survey|engineering|soil test|architectural|structural|interior|exterior design|subdivision|land planning|deed processing|المساح|الهندس|فحص الترب|الخرائط|الديكور|فرز الوحدات|تقسيم الأراض|تخطيط الأراض|الصكوك)/i.test(`${service.title} ${service.description}`));}catch{services=[];}
 }
 const sections=ar?[
 ["الاستثمار العقاري",["فرص استثمارية في القطاع العقاري"]],
 ["التطوير العقاري",["دراسة فرص تطوير الأراضي والمشاريع العقارية"]]
 ]:[
 ["Real Estate Investment",["Real estate investment opportunities"]],
 ["Real Estate Development",["Explore land and property development opportunities"]]
 ];
 return <section id="services" className="bg-[#042A46] py-16 text-white"><div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
 <p className="text-xs font-bold tracking-[.18em] text-[#F7CE1C]">{ar?"خدماتنا":"OUR SERVICES"}</p>
 <h2 className="mt-3 text-3xl font-light sm:text-4xl">{ar?"حلول عقارية متكاملة":"Integrated real estate solutions"}</h2>
 {services.length>0?<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{services.slice(0,6).map((service,index)=><article key={service.id} className="rounded-none border border-white/15 bg-white/[.045] p-6"><span className="text-sm text-[#F7CE1C]">{String(index+1).padStart(2,"0")}</span><h3 className="mt-3 text-xl font-bold">{service.title}</h3><p className="mt-4 whitespace-pre-line border-t border-white/15 pt-4 text-sm leading-7 text-white/75">{service.description}</p><div className="mt-4"><SalesWhatsApp locale={ar?"ar":"en"} message={(ar?"استفسار عن خدمة: ":"Service inquiry: ")+service.title} label={ar?"استفسار عبر واتساب — المبيعات مباشرة":"Ask sales directly on WhatsApp"}/></div></article>)}</div>:
 <div className="mt-8 grid gap-4 lg:grid-cols-3">{sections.map(([title,items],i)=><article key={String(title)} className="rounded-none border border-white/15 bg-white/[.045] p-6"><span className="text-sm text-[#F7CE1C]">0{i+1}</span><h3 className="mt-3 text-xl font-bold">{title}</h3><ul className="mt-5 space-y-3 border-t border-white/15 pt-5">{(items as string[]).map(item=><li key={item} className="text-sm leading-7 text-white/75">• {item}</li>)}</ul><div className="mt-4"><SalesWhatsApp locale={ar?"ar":"en"} message={(ar?"استفسار عن خدمة: ":"Service inquiry: ")+String(title)} label={ar?"استفسار عبر واتساب — المبيعات مباشرة":"Ask sales directly on WhatsApp"}/></div></article>)}</div>}
 </div></section>;
}
export function ProjectLocation({locale}:{locale:string}) {
 const ar=locale==="ar";
 const contacts=salesContacts;
 return <section className="bg-[#F6F8FA] py-14"><div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
 <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
  <div><p className="text-xs font-bold tracking-[.18em] text-[#A98500]">{ar?"موقع المشروع":"PROJECT LOCATION"}</p><h2 className="mt-3 text-2xl font-bold text-[#174D70]">{ar?"الدوحة هيلز – شمال مدينة جدة":"Doha Hills — North Jeddah"}</h2><p className="mt-3 max-w-2xl text-sm leading-8 text-[#456074]">{ar?"وفق الإعلان التعريفي المرفق، يقع المشروع في شمال مدينة جدة. تواصل مع فريق المبيعات لمعرفة الموقع التفصيلي والقطع المتاحة.":"The supplied project flyer identifies the development as being in North Jeddah. Contact the sales team for the precise location and current plot availability."}</p></div>
  <div className="rounded-none border border-[#DCE5EB] bg-white p-5"><p className="text-sm font-bold text-[#174D70]">{ar?"أرقام التواصل":"Sales contacts"}</p><div className="mt-3 flex flex-col gap-2" dir="ltr">{contacts.map(phone=><a key={phone} href={`tel:${phone}`} className="text-lg font-semibold tracking-wide text-[#174D70] hover:text-[#A98500]">{phone}</a>)}</div></div>
 </div>
 <div className="mt-6 flex flex-wrap gap-3 text-xs text-[#456074]"><span className="rounded-none border border-[#DCE5EB] bg-white px-4 py-2">{ar?"ترخيص الإعلان: 6201080993":"Ad license: 6201080993"}</span><span className="rounded-none border border-[#DCE5EB] bg-white px-4 py-2">{ar?"رخصة فال: 1200049021":"FAL license: 1200049021"}</span></div>
 </div></section>;
}
