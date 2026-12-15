import { localeAlternates } from "@/lib/canonical-navigation";
import SpotlightCard from "@/components/design-lab/SpotlightCard";
import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import { LabPageHeading, LabSectionHeading } from "@/components/design-lab/LabEditorial";
import { companyIdentity } from "@/lib/company-identity";
import { projectImages } from "@/lib/project-imagery";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CompanyServices } from "@/components/CompanyServices";
import { createPublicClient } from "@/lib/supabase/server";
import { filterPublicServices, serviceTextLanguage, serviceWhatsAppLabel, type PublicService } from "@/lib/public-service-copy";
import { isLocale } from "@/lib/i18n";
import { SalesWhatsApp } from "@/components/SalesWhatsApp";
import { InquiryForm } from "@/components/InquiryForm";
import { getDictionary } from "@/lib/dictionaries";

export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
 const {locale}=await params;if(!isLocale(locale))return{};
 const title=locale==="ar"?"الخدمات العقارية":"Real Estate Services";
 const description=locale==="ar"?"تعرّف على خدمات الاستثمار والتطوير العقاري.":"Explore real estate investment and development services.";
 return {title,description,alternates: localeAlternates(locale,"/services"),openGraph:{title,description}};
}
export default async function ServicesPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();const ar=locale==="ar";
 let services:PublicService[]=[];
 if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) try {
  const supabase=createPublicClient();
  const {data:serviceRows,error}=await supabase.from("services").select("id,title,description").eq("is_published",true).order("sort_order").order("created_at");
  if(error) console.error("Public services query failed",{code:error.code,message:error.message});
  else services=filterPublicServices((serviceRows??[]) as PublicService[]);
 } catch(error) {
  console.error("Public services page could not connect to Supabase",error);
 }
 return <main id="main-content" tabIndex={-1} className="lab-interior lab-service-page" data-lab-page="services">
  <LabPageHeading locale={locale} title={ar?"خدماتنا العقارية":"Our real estate services"} lead={ar?"حلول التسويق والتطوير العقاري للأفراد والمطورين والمستثمرين.":"Real estate marketing and development solutions for landowners, developers and investors."}><div className="lab-service-actions"><a href="#service-enquiry" className="lab-interior-button">{ar?"استفسر عن خدماتنا":"Ask about our services"}</a><a href="#partnerships" className="lab-interior-button">{ar?"شراكات التطوير":"Development partnerships"}</a></div></LabPageHeading>
<section className="lab-interior-shell"><LabSectionHeading eyebrow={ar?"مجالات عملنا":"OUR EXPERTISE"} title={ar?"خبرات عقارية تصنع القيمة":"Expertise that creates value"}/><div className="lab-expertise-grid">{companyIdentity[locale].fields.map((field,index)=><article key={field} className="lab-expertise-card"><span dir="ltr">0{index+1}</span><h3>{field}</h3></article>)}</div></section>
  {services.length ? <section className="mx-auto grid max-w-7xl gap-5 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 lg:px-12">{services.map((service)=><article key={service.id} className="awaed-service-card rounded-xl border border-[#E8EEF2] bg-white p-6 sm:p-8"><h2 lang={serviceTextLanguage(service.title)} dir="auto" className="text-xl font-bold text-[#174D70]">{service.title}</h2><p lang={serviceTextLanguage(service.description)} dir="auto" className="mt-4 whitespace-pre-line text-sm leading-8 text-[#456074]">{service.description}</p><div className="mt-5"><SalesWhatsApp locale={locale} message={(ar ? "استفسار عن خدمة: " : "Service inquiry: ") + service.title} label={serviceWhatsAppLabel(locale)} /></div></article>)}</section> : <CompanyServices locale={locale} initialServices={services}/> }
  <section id="service-enquiry" className="awaed-service-enquiry mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12"><h2 className="text-2xl font-bold text-[#042A46]">{ar?"استفسر عن خدماتنا":"Ask about our services"}</h2><p className="mt-2 text-sm leading-8 text-[#456074]">{ar?"يسعد فريقنا بخدمتكم والإجابة عن استفساراتكم.":"Our team is happy to assist with your enquiries."}</p><div className="mt-5 max-w-2xl rounded-xl border border-[#DCE5EB] bg-white p-5 sm:p-8"><InquiryForm locale={locale} labels={getDictionary(locale).home.inquiryForm} initialMessage={ar?"استفسار عن خدمات عوايد العقارية":"Inquiry about Awaed Real Estate services"} /></div></section>

  <section id="partnerships" className="mx-auto max-w-7xl scroll-mt-28 px-5 pb-14 sm:px-8 lg:px-12">
    <SpotlightCard theme="light" spotlightColor="#F7CE1C" intensity={0.12} ambient={false} grain={0} flare={false} className="awaed-lab-portfolio-cta grid gap-8 border border-[#DCE5EB] p-6 sm:p-10 lg:grid-cols-[.85fr_1.15fr]">
      <div><p className="text-xs font-bold text-[#765b00]">{ar?"شراكات التطوير":"DEVELOPMENT PARTNERSHIPS"}</p><h2 className="mt-3 text-3xl font-bold text-[#042A46]">{ar?"لنصنع القيمة معًا":"Let’s create value together"}</h2><p className="mt-3 leading-8 text-[#456074]">{ar?"نرحب بملّاك الأراضي الراغبين في تطوير أصولهم العقارية أو تسويقها، لدراسة فرص الشراكة.":"We welcome landowners interested in development or marketing partnerships."}</p></div>
      <CustomerRequestForm locale={locale}/>
    </SpotlightCard>
  </section>
 </main>;
}
