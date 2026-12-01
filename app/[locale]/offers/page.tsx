import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
 const {locale}=await params;if(!isLocale(locale))return{};
 const title=locale==="ar"?"العروض العقارية":"Real Estate Offers";
 const description=locale==="ar"?"استعرض أحدث العروض العقارية المنشورة من الشركة.":"Explore the latest published real estate offers.";
 return {title,description,alternates:{canonical:`/${locale}/offers`},openGraph:{title,description}};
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
 return <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F6F8FA]">
  <section className="awaed-editorial-banner bg-[#042A46] px-5 py-14 text-white sm:px-8 lg:px-12"><div className="mx-auto max-w-7xl"><p className="text-xs font-bold tracking-[.18em] text-[#F7CE1C]">{ar?"فرص عقارية":"PROPERTY OPPORTUNITIES"}</p><h1 className="mt-3 text-4xl font-light sm:text-6xl">{ar?"العروض العقارية":"Real Estate Offers"}</h1><p className="mt-3 max-w-2xl leading-8 text-white/90">{ar?"العروض العقارية التي تعتمدها الشركة وتنشرها لعملائها.":"Real estate offers approved and published by the company."}</p></div></section>
  <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
   {loadFailed?<p role="alert" className="rounded-2xl bg-amber-50 p-5 text-amber-900">{ar?"تعذر تحميل العروض حاليًا.":"Offers are temporarily unavailable."}</p>:offers.length===0?<div className="rounded-3xl border border-dashed border-[#DCE5EB] bg-white px-6 py-16 text-center"><h2 className="text-xl font-bold text-[#174D70]">{ar?"لا توجد عروض منشورة حاليًا":"No active offers at the moment"}</h2><p className="mt-3 text-sm text-[#456074]">{ar?"ستظهر العروض هنا عند إضافتها واعتماد نشرها من الإدارة.":"Offers will appear here once added and approved for publication."}</p><Link href={`/${locale}/properties`} className="mt-6 inline-flex rounded-full bg-[#174D70] px-6 py-3 text-sm font-semibold text-white">{ar?"استعرض العقارات":"Browse properties"}</Link></div>:
   <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{offers.map((offer)=><article key={offer.id} className="overflow-hidden rounded-2xl border border-[#E8EEF2] bg-white shadow-sm">{offer.image_url?<img src={offer.image_url} alt={offer.title} loading="lazy" className="aspect-[16/10] w-full object-cover"/>:<div className="flex aspect-[16/10] items-center justify-center bg-[#E8EEF2] text-sm text-[#456074]">{ar?"عرض عقاري":"Real estate offer"}</div>}<div className="p-5"><h2 className="text-lg font-bold text-[#174D70]">{offer.title}</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#456074]">{offer.description}</p>{(offer.starts_at||offer.ends_at)&&<p className="mt-4 text-xs text-[#456074]">{ar?"فترة العرض":"Offer period"}: {offer.starts_at??"—"} – {offer.ends_at??"—"}</p>}</div></article>)}</div>}
  </section>
 </main>;
}
