import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Offer = { id:string; title:string; description:string; image_url:string|null };

export async function HomeHighlights({locale}:{locale:"ar"|"en"}) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;
  const ar=locale==="ar";
  let offers: Offer[] = [];

  // CMS data is optional on the public homepage. A database/network issue must
  // not turn the entire page into a 500 response.
  try {
    const supabase=await createClient();
    const {data:offerRows,error:offerError}=await supabase.from("offers").select("id,title,description,image_url").eq("is_published",true).order("created_at",{ascending:false}).limit(2);
    if (offerError) console.error("Homepage offer highlights query failed", offerError);
    offers=(offerRows??[]) as Offer[];
  } catch (error) {
    console.error("Homepage CMS highlights unavailable", error);
    return null;
  }

  if (!offers.length) return null;
  return <section className="awaed-reveal mx-auto max-w-[1280px] space-y-14 px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
    {offers.length>0&&<div><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[.18em] text-[#A98500]">{ar?"فرص مميزة":"FEATURED OFFERS"}</p><h2 className="mt-3 text-3xl font-light text-[#174D70]">{ar?"أحدث العروض":"Latest offers"}</h2></div><Link href={`/${locale}/offers`} className="rounded-none border border-[#174D70]/25 px-5 py-2.5 text-sm font-semibold text-[#174D70]">{ar?"جميع العروض":"All offers"} ↗</Link></div><div className="mt-6 grid gap-8 sm:grid-cols-2">{offers.map(o=><article key={o.id} className="overflow-hidden rounded-none border border-[#E8EEF2] bg-white  sm:flex">{o.image_url?<img src={o.image_url} alt={o.title} loading="lazy" className="aspect-[16/10] w-full object-cover sm:aspect-auto sm:w-2/5"/>:<div className="flex aspect-[16/10] items-center justify-center bg-[#E8EEF2] text-sm text-[#456074] sm:w-2/5">{ar?"عرض عقاري":"Real estate offer"}</div>}<div className="p-5"><h3 className="font-bold text-[#174D70]">{o.title}</h3><p className="mt-3 line-clamp-3 text-sm leading-7 text-[#456074]">{o.description}</p></div></article>)}</div></div>}
  </section>;
}
