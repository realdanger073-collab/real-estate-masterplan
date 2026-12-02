import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CompanyServices } from "@/components/CompanyServices";
import { createClient } from "@/lib/supabase/server";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
 const {locale}=await params;if(!isLocale(locale))return{};
 const title=locale==="ar"?"الخدمات العقارية":"Real Estate Services";
 const description=locale==="ar"?"تعرّف على خدمات الاستثمار والتطوير العقاري والمقاولات.":"Explore real estate investment, development and contracting services.";
 return {title,description,alternates:{canonical:`/${locale}/services`},openGraph:{title,description}};
}
export default async function ServicesPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();const ar=locale==="ar";
 let services:{id:string;title:string;description:string}[]=[];
 try {
  const supabase=await createClient();
  const {data:serviceRows,error}=await supabase.from("services").select("id,title,description").eq("is_published",true).order("sort_order").order("created_at");
  if(error) console.error("Public services query failed",{code:error.code,message:error.message});
  else services=((serviceRows??[]) as {id:string;title:string;description:string}[]).filter(service=>!/(survey|engineering|soil test|architectural|structural|interior|exterior design|subdivision|land planning|deed processing|المساح|الهندس|فحص الترب|الخرائط|الديكور|فرز الوحدات|تقسيم الأراض|تخطيط الأراض|الصكوك)/i.test(`${service.title} ${service.description}`));
 } catch(error) {
  console.error("Public services page could not connect to Supabase",error);
 }
 return <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F6F8FA]">
  <section className="awaed-editorial-banner bg-[#042A46] px-5 py-14 text-white sm:px-8 lg:px-12"><div className="mx-auto max-w-7xl"><p className="text-xs font-bold tracking-[.18em] text-[#F7CE1C]">{ar?"خدمات عوايد العقارية":"AWAED REAL ESTATE SERVICES"}</p><h1 className="mt-3 text-4xl font-light sm:text-6xl">{ar?"خدماتنا":"Our Services"}</h1><p className="mt-3 max-w-2xl leading-8 text-white/90">{ar?"مجالات العمل والخدمات التي تقدمها الشركة في الاستثمار والتطوير العقاري والمقاولات.":"The company’s service areas across real estate investment, development and contracting."}</p></div></section>
  {services.length ? <section className="mx-auto grid max-w-7xl gap-5 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 lg:px-12">{services.map((service)=><article key={service.id} className="rounded-2xl border border-[#E8EEF2] bg-white p-6 shadow-sm"><h2 className="text-xl font-bold text-[#174D70]">{service.title}</h2><p className="mt-4 whitespace-pre-line text-sm leading-8 text-[#456074]">{service.description}</p></article>)}</section> : <CompanyServices locale={locale}/> }
  <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12"><p className="text-sm leading-8 text-[#456074]">{ar?"للاستفسار عن نطاق أي خدمة وتفاصيل تنفيذها، يرجى التواصل مع فريق الشركة.":"For service scope and delivery details, contact the company team."}</p></section>
 </main>;
}
