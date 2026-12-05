import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CompanyServices } from "@/components/CompanyServices";
import { createClient } from "@/lib/supabase/server";
import { isLocale } from "@/lib/i18n";
import { SalesWhatsApp } from "@/components/SalesWhatsApp";
import { InquiryForm } from "@/components/InquiryForm";
import { getDictionary } from "@/lib/dictionaries";

export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
 const {locale}=await params;if(!isLocale(locale))return{};
 const title=locale==="ar"?"الخدمات العقارية":"Real Estate Services";
 const description=locale==="ar"?"تعرّف على خدمات الاستثمار والتطوير العقاري.":"Explore real estate investment and development services.";
 return {title,description,alternates:{canonical:`/${locale}/services`},openGraph:{title,description}};
}
export default async function ServicesPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();const ar=locale==="ar";
 let services:{id:string;title:string;description:string}[]=[];
 try {
  const supabase=await createClient();
  const {data:serviceRows,error}=await supabase.from("services").select("id,title,description").eq("is_published",true).order("sort_order").order("created_at");
  if(error) console.error("Public services query failed",{code:error.code,message:error.message});
  else services=((serviceRows??[]) as {id:string;title:string;description:string}[]).filter(service=>!/(contracting|المقاولات|مقاولات|survey|engineering|soil test|architectural|structural|interior|exterior design|subdivision|land planning|deed processing|المساح|الهندس|فحص الترب|الخرائط|الديكور|فرز الوحدات|تقسيم الأراض|تخطيط الأراض|الصكوك)/i.test(`${service.title} ${service.description}`));
 } catch(error) {
  console.error("Public services page could not connect to Supabase",error);
 }
 return <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F6F8FA]">
  <section className="awaed-editorial-banner text-white">
    <div className="awaed-shell grid items-center gap-8 md:grid-cols-[1.15fr_1fr]">
      <div>
        <h1 className="awaed-display">{ar ? "خدماتنا" : "Our Services"}</h1>
        <p className="mt-3 max-w-2xl leading-8 text-white/90">{ar ? "مجالات العمل والخدمات التي تقدمها الشركة في الاستثمار والتطوير العقاري." : "The company’s service areas across real estate investment and development."}</p>
      </div>
      <figure>
        <img src="/doha-hills/concept-overview-mobile.webp" srcSet="/doha-hills/concept-overview-mobile.webp 800w, /doha-hills/concept-overview-medium.webp 1280w" sizes="(min-width: 768px) 45vw, 90vw" alt="" className="aspect-[2/1] w-full rounded-sm object-cover" decoding="async" />
        <figcaption className="mt-2 text-xs text-white/80">{ar ? "تصوّر مستقبلي توضيحي للدوحة هيلز" : "Illustrative future concept of Doha Hills"}</figcaption>
      </figure>
    </div>
  </section>
  {services.length ? <section className="mx-auto grid max-w-7xl gap-5 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 lg:px-12">{services.map((service)=><article key={service.id} className="awaed-service-card rounded-xl border border-[#E8EEF2] bg-white p-6 sm:p-8"><h2 className="text-xl font-bold text-[#174D70]">{service.title}</h2><p className="mt-4 whitespace-pre-line text-sm leading-8 text-[#456074]">{service.description}</p><div className="mt-5"><SalesWhatsApp locale={locale} message={(ar ? "استفسار عن خدمة: " : "Service inquiry: ") + service.title} label={ar ? "استفسار عبر واتساب — المبيعات مباشرة" : "Ask sales directly on WhatsApp"} /></div></article>)}</section> : <CompanyServices locale={locale}/> }
  <section className="awaed-service-enquiry mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12"><h2 className="text-2xl font-bold text-[#042A46]">{ar?"استفسر عن خدماتنا":"Ask about our services"}</h2><p className="mt-2 text-sm leading-8 text-[#456074]">{ar?"تواصل مباشرة مع فريق المبيعات للاستفسار عن الخدمات.":"Contact our sales team directly for service enquiries."}</p><div className="mt-5 max-w-2xl rounded-xl border border-[#DCE5EB] bg-white p-5 sm:p-8"><InquiryForm locale={locale} labels={getDictionary(locale).home.inquiryForm} initialMessage={ar?"استفسار عن خدمات عوايد العقارية":"Inquiry about Awaed Real Estate services"} /></div></section>
 </main>;
}
