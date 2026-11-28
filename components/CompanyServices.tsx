import { createClient } from "@/lib/supabase/server";

type ServiceRecord = { id: string; title: string; description: string };

export async function CompanyServices({locale}:{locale:string}) {
 const ar=locale==="ar";
 let services:ServiceRecord[]=[];
 if(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY){
  try{const supabase=await createClient();const {data}=await supabase.from("services").select("id,title,description").eq("is_published",true).order("sort_order").order("created_at");services=(data??[]) as ServiceRecord[];}catch{services=[];}
 }
 const sections=ar?[
 ["القسم الهندسي والخطوط المساحية",["الرفع المساحي","فحص التربة","تصميم الخرائط المعمارية والإنشائية","تصميم الديكورات الداخلية والخارجية","فرز الوحدات السكنية","تقسيم وتخطيط الأراضي","معالجة الصكوك العقارية"]],
 ["الاستثمار والتطوير العقاري",["الاستثمار العقاري","التطوير العقاري"]],
 ["المقاولات العامة",["أعمال المقاولات العامة"]]
 ]:[
 ["Engineering & Surveying",["Land surveying","Soil testing","Architectural and structural drawings","Interior and exterior design","Residential unit subdivision","Land subdivision and planning","Real estate deed processing"]],
 ["Real Estate Investment & Development",["Real estate investment","Real estate development"]],
 ["General Contracting",["General contracting"]]
 ];
 return <section id="services" className="bg-[#102c2a] py-16 text-white"><div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
 <p className="text-xs font-bold tracking-[.18em] text-[#d2b783]">{ar?"خدماتنا":"OUR SERVICES"}</p>
 <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{ar?"حلول عقارية وهندسية متكاملة":"Integrated real estate and engineering solutions"}</h2>
 {services.length>0?<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{services.slice(0,6).map((service,index)=><article key={service.id} className="rounded-2xl border border-white/15 bg-white/[.045] p-6"><span className="text-sm text-[#d2b783]">{String(index+1).padStart(2,"0")}</span><h3 className="mt-3 text-xl font-bold">{service.title}</h3><p className="mt-4 whitespace-pre-line border-t border-white/15 pt-4 text-sm leading-7 text-white/75">{service.description}</p></article>)}</div>:
 <div className="mt-8 grid gap-4 lg:grid-cols-3">{sections.map(([title,items],i)=><article key={String(title)} className="rounded-2xl border border-white/15 bg-white/[.045] p-6"><span className="text-sm text-[#d2b783]">0{i+1}</span><h3 className="mt-3 text-xl font-bold">{title}</h3><ul className="mt-5 space-y-3 border-t border-white/15 pt-5">{(items as string[]).map(item=><li key={item} className="text-sm leading-7 text-white/75">• {item}</li>)}</ul></article>)}</div>}
 </div></section>;
}
export function ProjectLocation({locale}:{locale:string}) {
 const ar=locale==="ar";
 return <section className="bg-[#f1f4ef] py-14"><div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center lg:px-12">
 <div><p className="text-xs font-bold tracking-[.18em] text-[#9a7b48]">{ar?"موقع المشروع":"PROJECT LOCATION"}</p><h2 className="mt-3 text-2xl font-bold text-[#173d38]">{ar?"جدة – المملكة العربية السعودية":"Jeddah, Saudi Arabia"}</h2><p className="mt-3 text-sm leading-8 text-[#60736b]">{ar?"بالقرب من مطار الملك عبدالعزيز الدولي وطريق المدينة المنورة، وفق ملف المشروع.":"Near King Abdulaziz International Airport and Madinah Road, according to the supplied project material."}</p><p className="mt-2 font-mono text-xs text-[#60736b]" dir="ltr">21.819451, 39.111345</p></div>
 <a href="https://www.google.com/maps?q=21.819451,39.111345" target="_blank" rel="noreferrer" className="rounded-full bg-[#173d38] px-7 py-3 text-center text-sm font-bold text-white">{ar?"افتح الموقع على الخريطة":"Open in Maps"} ↗</a>
 </div></section>;
}
