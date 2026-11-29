import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Property = { id:string; title:string|null; plot_number:string; area_m2:number; price:number|null; cover_image_url:string|null; location_label:string|null };
type Offer = { id:string; title:string; description:string; image_url:string|null };

export async function HomeHighlights({locale}:{locale:"ar"|"en"}) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;
  const ar=locale==="ar";
  let properties: Property[] = [];
  let offers: Offer[] = [];

  // CMS data is optional on the public homepage. A database/network issue must
  // not turn the entire page into a 500 response.
  try {
    const supabase=await createClient();
    const [{data:propertyRows,error:propertyError},{data:offerRows,error:offerError}]=await Promise.all([
      supabase.from("plots").select("id,title,plot_number,area_m2,price,cover_image_url,location_label").eq("is_published",true).eq("is_demo",false).order("created_at",{ascending:false}).limit(3),
      supabase.from("offers").select("id,title,description,image_url").eq("is_published",true).order("created_at",{ascending:false}).limit(2)
    ]);
    if (propertyError) console.error("Homepage property highlights query failed", propertyError);
    if (offerError) console.error("Homepage offer highlights query failed", offerError);
    properties=(propertyRows??[]) as Property[];
    offers=(offerRows??[]) as Offer[];
  } catch (error) {
    console.error("Homepage CMS highlights unavailable", error);
    return null;
  }

  if (!properties.length && !offers.length) return null;
  return <section className="mx-auto max-w-[1280px] space-y-14 px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
    {properties.length>0&&<div><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[.18em] text-[#9a7b48]">{ar?"مختارات عقارية":"PROPERTY PICKS"}</p><h2 className="mt-3 text-3xl font-bold text-[#173d38]">{ar?"أحدث العقارات":"Latest properties"}</h2></div><Link href={`/${locale}/properties`} className="rounded-full border border-[#173d38]/25 px-5 py-2.5 text-sm font-semibold text-[#173d38]">{ar?"جميع العقارات":"All properties"} ↗</Link></div><div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{properties.map(p=><article key={p.id} className="overflow-hidden rounded-2xl border border-[#e1e8df] bg-white shadow-sm">{p.cover_image_url?<img src={p.cover_image_url} alt={p.title??p.plot_number} loading="lazy" className="aspect-[16/10] w-full object-cover"/>:<div className="flex aspect-[16/10] items-center justify-center bg-[#e8eee7] text-sm text-[#71817b]">{ar?"صورة العقار قريبًا":"Property image coming soon"}</div>}<div className="p-5"><h3 className="font-bold text-[#173d38]">{p.title||(ar?`قطعة ${p.plot_number}`:`Plot ${p.plot_number}`)}</h3><p className="mt-2 text-sm text-[#71817b]">{p.location_label||(ar?"الموقع عند الاستفسار":"Location on inquiry")}</p><p className="mt-3 text-sm font-semibold text-[#173d38]">{Number(p.area_m2).toLocaleString(ar?"ar-SA":"en-US")} {ar?"م²":"m²"} · {p.price==null?(ar?"السعر عند الاستفسار":"Price on request"):`${Number(p.price).toLocaleString(ar?"ar-SA":"en-US")} ${ar?"ر.س":"SAR"}`}</p><Link href={`/${locale}/properties/${p.id}`} className="mt-4 inline-flex text-sm font-semibold text-[#9a7b48]">{ar?"تفاصيل العقار":"Property details"} →</Link></div></article>)}</div></div>}
    {offers.length>0&&<div><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[.18em] text-[#9a7b48]">{ar?"فرص مميزة":"FEATURED OFFERS"}</p><h2 className="mt-3 text-3xl font-bold text-[#173d38]">{ar?"أحدث العروض":"Latest offers"}</h2></div><Link href={`/${locale}/offers`} className="rounded-full border border-[#173d38]/25 px-5 py-2.5 text-sm font-semibold text-[#173d38]">{ar?"جميع العروض":"All offers"} ↗</Link></div><div className="mt-6 grid gap-5 sm:grid-cols-2">{offers.map(o=><article key={o.id} className="overflow-hidden rounded-2xl border border-[#e1e8df] bg-white shadow-sm sm:flex">{o.image_url?<img src={o.image_url} alt={o.title} loading="lazy" className="aspect-[16/10] w-full object-cover sm:aspect-auto sm:w-2/5"/>:<div className="flex aspect-[16/10] items-center justify-center bg-[#e8eee7] text-sm text-[#71817b] sm:w-2/5">{ar?"عرض عقاري":"Real estate offer"}</div>}<div className="p-5"><h3 className="font-bold text-[#173d38]">{o.title}</h3><p className="mt-3 line-clamp-3 text-sm leading-7 text-[#60736b]">{o.description}</p></div></article>)}</div></div>}
  </section>;
}
