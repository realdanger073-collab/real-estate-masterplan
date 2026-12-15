import { localeAlternates } from "@/lib/canonical-navigation";
import { LabPageHeading } from "@/components/design-lab/LabEditorial";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
 const {locale}=await params;if(!isLocale(locale))return{};
 const title=locale==="ar"?"العروض العقارية":"Real Estate Offers";
 const description=locale==="ar"?"استعرض الفرص العقارية لدى عوايد.":"Explore Awaed real estate opportunities.";
 return {title,description,alternates: localeAlternates(locale,"/offers"),openGraph:{title,description}};
}
type Offer={id:string;title:string;description:string;image_url:string|null;starts_at:string|null;ends_at:string|null};
export default async function OffersPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();const ar=locale==="ar";
 let offers: Offer[] = [];
 let loadFailed = false;
 try {
  const supabase = await createClient();
  const { data, error } = await supabase.from("offers").select("id,title,description,image_url,starts_at,ends_at").eq("is_published",true).order("created_at",{ascending:false});
  if (error) {
   loadFailed = true;
   console.error("Public offers query failed", { code: error.code, message: error.message });
  } else {
   offers = (data ?? []) as Offer[];
  }
 } catch (error) {
  loadFailed = true;
  console.error("Public offers page could not connect to Supabase", error);
 }
 return <main id="main-content" tabIndex={-1} className="lab-interior lab-offers-page" data-lab-page="offers">
  <LabPageHeading locale={locale} title={ar?"العروض العقارية":"Real estate offers"} lead={ar?"استعرض الفرص العقارية لدى عوايد.":"Explore real estate opportunities from Awaed."}/>
  <section className="awaed-shell awaed-section">
   {loadFailed?<p role="alert" className="lab-quiet-state">{ar?"تعذر تحميل العروض حاليًا.":"Offers are temporarily unavailable."}</p>:offers.length===0?<div className="lab-quiet-state text-center"><h2 className="text-xl font-bold text-[#174D70]">{ar?"لا توجد عروض حاليًا":"No active offers at the moment"}</h2><Link href={`/${locale}/properties`} className="mt-6 inline-flex rounded-full bg-[#174D70] px-6 py-3 text-sm font-semibold text-white">{ar?"استعرض العقارات":"Browse properties"}</Link></div>:
   <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{offers.map((offer)=><article key={offer.id} className="overflow-hidden rounded-2xl border border-[#E8EEF2] bg-white shadow-sm">{offer.image_url?<img src={offer.image_url} alt={offer.title} loading="lazy" className="aspect-[16/10] w-full object-cover"/>:<div className="flex aspect-[16/10] items-center justify-center bg-[#E8EEF2] text-sm text-[#456074]">{ar?"عرض عقاري":"Real estate offer"}</div>}<div className="p-5"><h2 className="text-lg font-bold text-[#174D70]">{offer.title}</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#456074]">{offer.description}</p>{(offer.starts_at||offer.ends_at)&&<p className="mt-4 text-xs text-[#456074]">{ar?"فترة العرض":"Offer period"}: {offer.starts_at??"—"} – {offer.ends_at??"—"}</p>}</div></article>)}</div>}
  </section>
 </main>;
}
