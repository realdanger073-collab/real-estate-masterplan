import { localeAlternates } from "@/lib/canonical-navigation";
import { InquiryForm } from "@/components/InquiryForm";
import { getDictionary } from "@/lib/dictionaries";
import { companyIdentity, companyOffice } from "@/lib/company-identity";
import { LabPageHeading, LabSectionHeading } from "@/components/design-lab/LabEditorial";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isLocale } from "@/lib/i18n";
import { companySocialLinks } from "@/lib/company-social";
import { SalesWhatsApp } from "@/components/SalesWhatsApp";
import { primarySalesPhone } from "@/lib/sales-contacts";
import Link from "next/link";

type Profile={company_name_ar?:string;company_name_en?:string;about_ar?:string;about_en?:string;phone?:string;email?:string;whatsapp?:string;address_ar?:string;address_en?:string;instagram?:string;x?:string;snapchat?:string;tiktok?:string;linkedin?:string};

export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
 const {locale}=await params;if(!isLocale(locale))return{};
 const title=locale==="ar"?"من نحن والتواصل":"About & Contact";
 const description=locale==="ar"?"تعرّف على الشركة ووسائل التواصل الرسمية.":"Learn about the company and find its official contact channels.";
 return {title,description,alternates: localeAlternates(locale,"/about"),openGraph:{title,description}};
}
export default async function AboutPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();const ar=locale==="ar";
 let profile:Profile={};
 if(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY){
  try{const supabase=await createClient();const {data}=await supabase.from("project_content").select("value").eq("key","site_profile").maybeSingle();profile=(data?.value??{}) as Profile;}catch{profile={};}
 }
 const name=ar ? "عوايد العقارية" : "Awaed Real Estate";
 const about=companyIdentity[locale].about;
 const phone=profile.phone?.trim() || primarySalesPhone;
 const address=companyOffice[locale].address;
 const socials=companySocialLinks({...profile,snapchat:"https://www.snapchat.com/add/awaedreal",tiktok:"https://www.tiktok.com/@awaedreal"});
 return <main id="main-content" tabIndex={-1} className="lab-interior lab-about-page" data-lab-page="about">
  <LabPageHeading locale={locale} title={ar?"من نحن":"About us"} lead={about} eyebrow={companyIdentity[locale].slogan}><a href="#contact" className="lab-interior-button">{ar?"تواصل معنا":"Contact us"}</a><a href="#company-credentials-heading" className="lab-breadcrumb !mb-0">{ar?"التراخيص والاعتمادات":"Licenses and registration"}</a></LabPageHeading>
<section className="lab-identity-block"><div className="lab-identity-grid"><article><p className="lab-page-kicker"><span/>{ar?"01":"01"}</p><h2>{ar?"رؤيتنا":"Our vision"}</h2><p>{companyIdentity[locale].vision}</p></article><article><p className="lab-page-kicker"><span/>{ar?"02":"02"}</p><h2>{ar?"رسالتنا":"Our mission"}</h2><p>{companyIdentity[locale].mission}</p></article></div></section>
  <section className="lab-values-strip"><div><h2>{ar?"قيمنا":"Our values"}</h2><ul>{companyIdentity[locale].values.map(value=><li key={value}>{value}</li>)}</ul></div></section>
  <section className="lab-interior-shell"><LabSectionHeading title={ar?"مجالات عملنا":"Our expertise"} lead={ar?"تعرّف على خدمات التسويق والتطوير العقاري لدى عوايد.":"Explore our marketing and development services."}/><Link href={`/${locale}/services`} className="lab-interior-button">{ar?"استكشف الخدمات":"Explore our services"} <span>{ar?"←":"→"}</span></Link></section>
  <section aria-labelledby="company-credentials-heading" className="mx-auto max-w-7xl px-5 pt-12 sm:px-8 lg:px-12">
   <div className="awaed-info-panel border-t-4 border-t-[#F7CE1C]">
    <p className="text-xs font-bold text-[#174D70]">{ar?"بيانات الشركة الرسمية":"OFFICIAL COMPANY DETAILS"}</p>
    <h2 id="company-credentials-heading" className="mt-2 text-2xl font-bold text-[#042A46]">{ar?"التراخيص والاعتمادات":"Licenses and registration"}</h2>
    <p className="mt-3 text-sm leading-7 text-[#456074]">{ar?"شركة عوايد العقاريه · شركة ذات مسؤولية محدودة":"Awaed Real Estate · Limited liability company"}</p>
    <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
     {[
      {label:ar?"السجل التجاري (الرقم الوطني الموحد)":"Commercial registration (Unified National Number)",number:"7052575896"},
      {label:ar?"رخصة فال":"FAL license",number:"1200049021"},
      {label:ar?"ترخيص الإعلان العقاري":"Real estate advertising license",number:"6201080993"},
     ].map(({label,number})=><div key={number} className="min-w-0 rounded-xl border border-[#DCE5EB] bg-[#F6F8FA] p-4"><dt className="text-sm font-semibold leading-6 text-[#456074]">{label}</dt><dd dir="ltr" className="mt-2 text-start text-xl font-bold tabular-nums text-[#042A46]">{number}</dd></div>)}
    </dl>
   </div>
  </section>
  <section className="mx-auto grid max-w-7xl gap-6 px-5 py-12 sm:px-8 md:grid-cols-2 lg:px-12">
   <article className="awaed-info-panel"><h2 className="text-xl font-bold text-[#174D70]">{ar?"بيانات التواصل":"Contact details"}</h2><div className="mt-5 space-y-4 text-sm text-[#456074]">
    <p>{ar?"الهاتف":"Phone"}: <a dir="ltr" href={`tel:${phone}`} className="font-semibold text-[#174D70]">{phone}</a></p>
    {profile.email&&<p>{ar?"البريد الإلكتروني":"Email"}: <a href={`mailto:${profile.email}`} className="font-semibold text-[#174D70]">{profile.email}</a></p>}
    <div><SalesWhatsApp locale={locale} phone={profile.whatsapp?.trim() || primarySalesPhone} /></div>
    <p>{ar?"عنوان مقر عوايد":"Awaed office address"}: {address}</p><a href={companyOffice.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg bg-[#042A46] px-4 py-2 font-bold text-white hover:bg-[#174D70]">{ar?"الاتجاهات إلى مقر عوايد":"Directions to Awaed office"}</a>
    <p><a href="#contact" className="font-semibold text-[#174D70] underline">{ar?"أرسل استفسارك إلى فريق المبيعات":"Send an enquiry to the sales team"}</a></p>
   </div></article>
   <article className="awaed-info-panel"><h2 className="text-xl font-bold text-[#174D70]">{ar?"حسابات التواصل الاجتماعي":"Social media"}</h2><div className="mt-5 flex flex-wrap gap-3">{socials.map(([label,url])=><a key={label} href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#174D70]/20 px-4 py-2 text-sm font-semibold text-[#174D70] hover:bg-[#F6F8FA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#174D70]">{label==="Snapchat"?<><svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 3c-3 0-5 2-5 5v3l-3 2 3 2 1 3 4-1 4 1 1-3 3-2-3-2V8c0-3-2-5-5-5Z" strokeLinejoin="round"/></svg><span>{ar?"سناب شات":"Snapchat"} <bdi dir="ltr" className="block text-xs font-normal">@awaedreal</bdi></span></>:label==="TikTok"?<><svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="currentColor"><path d="M14 3h3c0 3 2 5 5 5v3c-2 0-4-1-5-2v8a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3Z"/></svg><span>{ar?"تيك توك":"TikTok"} <bdi dir="ltr" className="block text-xs font-normal">@awaedreal</bdi></span></>:<span>{label} ↗</span>}</a>)}</div>{socials.length===0&&<p className="mt-4 text-sm text-[#456074]">{ar?"للاستفسارات، تواصل مباشرة مع فريق المبيعات.":"For enquiries, contact our sales team directly."}</p>}</article>
  </section>

  <section id="contact" className="mx-auto max-w-7xl scroll-mt-28 px-5 pb-14 sm:px-8 lg:px-12">
    <div className="grid gap-8 border border-[#DCE5EB] bg-white p-6 sm:p-10 lg:grid-cols-[.85fr_1.15fr]">
      <div><p className="text-xs font-bold text-[#765b00]">{ar?"فريق المبيعات":"SALES TEAM"}</p><h2 className="mt-3 text-3xl font-bold text-[#042A46]">{ar?"تواصل معنا":"Contact us"}</h2><p className="mt-3 max-w-prose leading-8 text-[#456074]">{getDictionary(locale).home.contactText}</p></div>
      <InquiryForm labels={getDictionary(locale).home.inquiryForm} locale={locale}/>
    </div>
  </section>
 </main>;
}
