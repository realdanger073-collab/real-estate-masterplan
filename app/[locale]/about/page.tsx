import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isLocale } from "@/lib/i18n";
import { SalesWhatsApp } from "@/components/SalesWhatsApp";
import { publicCompanyCopy } from "@/lib/public-company-copy";
import { primarySalesPhone } from "@/lib/sales-contacts";
import Link from "next/link";

type Profile={company_name_ar?:string;company_name_en?:string;about_ar?:string;about_en?:string;phone?:string;email?:string;whatsapp?:string;address_ar?:string;address_en?:string;instagram?:string;x?:string;snapchat?:string;linkedin?:string};

export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
 const {locale}=await params;if(!isLocale(locale))return{};
 const title=locale==="ar"?"من نحن والتواصل":"About & Contact";
 const description=locale==="ar"?"تعرّف على الشركة ووسائل التواصل الرسمية.":"Learn about the company and find its official contact channels.";
 return {title,description,alternates:{canonical:`/${locale}/about`},openGraph:{title,description}};
}
export default async function AboutPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();const ar=locale==="ar";
 let profile:Profile={};
 if(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY){
  try{const supabase=await createClient();const {data}=await supabase.from("project_content").select("value").eq("key","site_profile").maybeSingle();profile=(data?.value??{}) as Profile;}catch{profile={};}
 }
 const name=ar ? "عوايد العقارية" : "Awaed Real Estate";
 const about=publicCompanyCopy(ar?profile.about_ar:profile.about_en) || (ar ? "عوايد العقارية تعمل في الاستثمار والتطوير العقاري، وتستقبل استفسارات العملاء ورغبات الشراء وطلبات الشراكة لتطوير الأراضي وتسويقها." : "Awaed Real Estate focuses on real estate investment and development, welcoming customer enquiries, expressions of purchase interest and land development or marketing partnership requests.");
 const phone=profile.phone?.trim() || primarySalesPhone;
 const address=(ar?profile.address_ar:profile.address_en)||"";
 const socials=[["Instagram",profile.instagram],["X",profile.x],["Snapchat",profile.snapchat],["LinkedIn",profile.linkedin]].filter((item):item is [string,string]=>Boolean(item[1]));
 return <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F6F8FA]">
  <section className="awaed-editorial-banner bg-[#042A46] px-5 py-14 text-white sm:px-8 lg:px-12"><div className="mx-auto max-w-7xl"><p className="text-xs font-bold tracking-[.18em] text-[#F7CE1C]">{ar?"تعرف علينا":"GET TO KNOW US"}</p><h1 className="mt-3 text-4xl font-light sm:text-6xl">{ar?"من نحن":"About us"}</h1><p className="mt-3 max-w-2xl text-lg text-white/75">{name}</p>{about&&<p className="mt-5 max-w-3xl whitespace-pre-line text-sm leading-8 text-white/90">{about}</p>}</div></section>
  <section className="mx-auto grid max-w-7xl gap-6 px-5 py-12 sm:px-8 md:grid-cols-2 lg:px-12">
   <article className="awaed-info-panel"><h2 className="text-xl font-bold text-[#174D70]">{ar?"بيانات التواصل":"Contact details"}</h2><div className="mt-5 space-y-4 text-sm text-[#456074]">
    <p>{ar?"الهاتف":"Phone"}: <a dir="ltr" href={`tel:${phone}`} className="font-semibold text-[#174D70]">{phone}</a></p>
    {profile.email&&<p>{ar?"البريد الإلكتروني":"Email"}: <a href={`mailto:${profile.email}`} className="font-semibold text-[#174D70]">{profile.email}</a></p>}
    <p><SalesWhatsApp locale={locale} phone={profile.whatsapp?.trim() || primarySalesPhone} /></p>
    {address&&<p>{ar?"العنوان":"Address"}: {address}</p>}
    <p><Link href={`/${locale}#contact`} className="font-semibold text-[#174D70] underline">{ar?"أرسل استفسارك إلى فريق المبيعات":"Send an enquiry to the sales team"}</Link></p>
   </div></article>
   <article className="awaed-info-panel"><h2 className="text-xl font-bold text-[#174D70]">{ar?"حسابات التواصل الاجتماعي":"Social media"}</h2><div className="mt-5 flex flex-wrap gap-3">{socials.map(([label,url])=><a key={label} href={url} target="_blank" rel="noreferrer" className="rounded-full border border-[#174D70]/20 px-4 py-2 text-sm font-semibold text-[#174D70] hover:bg-[#F6F8FA]">{label} ↗</a>)}</div>{socials.length===0&&<p className="mt-4 text-sm text-[#456074]">{ar?"للاستفسارات، تواصل مباشرة مع فريق المبيعات.":"For enquiries, contact our sales team directly."}</p>}</article>
  </section>
 </main>;
}
