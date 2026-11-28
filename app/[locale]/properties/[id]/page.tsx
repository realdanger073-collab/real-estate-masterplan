import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isLocale } from "@/lib/i18n";

type Property = {
  id: string; title: string | null; plot_number: string; block_number: string;
  area_m2: number; price: number | null; status: "available" | "reserved" | "sold";
  description: string | null; location_label: string | null; google_maps_url: string | null;
  cover_image_url: string | null; gallery_images: string[] | null;
};

async function getProperty(id: string): Promise<Property | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("plots")
    .select("id,title,plot_number,block_number,area_m2,price,status,description,location_label,google_maps_url,cover_image_url,gallery_images")
    .eq("id", id).eq("is_published", true).eq("is_demo", false).maybeSingle();
  if (error || !data) return null;
  return data as Property;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale, id } = await params;
  if (!isLocale(locale)) return {};
  const property = await getProperty(id);
  if (!property) return { title: locale === "ar" ? "العقار غير موجود" : "Property not found" };
  const title = property.title || (locale === "ar" ? `قطعة ${property.plot_number}` : `Plot ${property.plot_number}`);
  const description = property.description?.slice(0, 160) || (locale === "ar" ? "تفاصيل العقار ومواصفاته وموقعه." : "Property details, specifications and location.");
  return { title, description, alternates: { canonical: `/${locale}/properties/${id}` }, openGraph: { title, description, images: property.cover_image_url ? [property.cover_image_url] : [] } };
}

export default async function PropertyDetailsPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const property = await getProperty(id);
  if (!property) notFound();
  const ar = locale === "ar";
  const title = property.title || (ar ? `قطعة ${property.plot_number}` : `Plot ${property.plot_number}`);
  const gallery = [...new Set([property.cover_image_url, ...(property.gallery_images ?? [])].filter((url): url is string => Boolean(url)))].slice(0, 31);
  const status = ar ? ({available:"متاح",reserved:"محجوز",sold:"مباع"}[property.status]) : property.status;

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#f5f7f3]">
      <section className="bg-[#102c2a] px-5 py-10 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <Link href={`/${locale}/properties`} className="text-sm text-white/70 hover:text-white">← {ar ? "العودة إلى العقارات" : "Back to properties"}</Link>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs font-bold tracking-[.18em] text-[#d2b783]">{ar ? "تفاصيل العقار" : "PROPERTY DETAILS"}</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h1><p className="mt-2 text-white/65">{property.location_label || (ar ? "الموقع متاح عند الاستفسار" : "Location available on inquiry")}</p></div>
            <span className="rounded-full border border-white/20 px-4 py-2 text-sm">{status}</span>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1.35fr_.65fr] lg:px-12">
        <div>
          {gallery.length ? <div className="grid gap-4 sm:grid-cols-2">
            {gallery.map((url,index)=><div key={url} className={index===0?"overflow-hidden rounded-2xl bg-[#e8eee7] sm:col-span-2": "overflow-hidden rounded-2xl bg-[#e8eee7]"}>
              <img src={url} alt={ar ? `صورة ${index+1} للعقار ${title}` : `Property photo ${index+1} for ${title}`} loading={index===0?"eager":"lazy"} className={index===0?"max-h-[560px] w-full object-cover":"aspect-[4/3] w-full object-cover"} />
            </div>)}
          </div> : <div className="flex aspect-[16/9] items-center justify-center rounded-2xl border border-dashed border-[#cbd6ca] bg-white text-sm text-[#71817b]">{ar ? "لا توجد صور مضافة لهذا العقار بعد" : "No photos have been added for this property yet"}</div>}
          <div className="mt-8 rounded-2xl border border-[#e1e8df] bg-white p-6">
            <h2 className="text-xl font-bold text-[#173d38]">{ar ? "وصف العقار" : "Property description"}</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-8 text-[#60736b]">{property.description || (ar ? "لم تتم إضافة وصف لهذا العقار بعد." : "A description has not been added for this property yet.")}</p>
          </div>
        </div>
        <aside className="h-fit rounded-2xl border border-[#e1e8df] bg-white p-6">
          <h2 className="text-xl font-bold text-[#173d38]">{ar ? "مواصفات العقار" : "Specifications"}</h2>
          <dl className="mt-5 divide-y divide-[#e7ece6]">
            <div className="py-4"><dt className="text-sm text-[#71817b]">{ar ? "رقم القطعة" : "Plot number"}</dt><dd className="mt-1 font-semibold text-[#173d38]">{property.plot_number}</dd></div>
            <div className="py-4"><dt className="text-sm text-[#71817b]">{ar ? "رقم البلوك" : "Block"}</dt><dd className="mt-1 font-semibold text-[#173d38]">{property.block_number}</dd></div>
            <div className="py-4"><dt className="text-sm text-[#71817b]">{ar ? "المساحة" : "Area"}</dt><dd className="mt-1 font-semibold text-[#173d38]">{Number(property.area_m2).toLocaleString(ar?"ar-SA":"en-US")} {ar?"م²":"m²"}</dd></div>
            <div className="py-4"><dt className="text-sm text-[#71817b]">{ar ? "السعر" : "Price"}</dt><dd className="mt-1 font-semibold text-[#173d38]">{property.price == null ? (ar?"عند الاستفسار":"On request") : `${Number(property.price).toLocaleString(ar?"ar-SA":"en-US")} ${ar?"ر.س":"SAR"}`}</dd></div>
            <div className="py-4"><dt className="text-sm text-[#71817b]">{ar ? "الموقع" : "Location"}</dt><dd className="mt-1 font-semibold text-[#173d38]">{property.location_label || (ar?"عند الاستفسار":"On inquiry")}</dd></div>
          </dl>
          {property.google_maps_url && <a href={property.google_maps_url} target="_blank" rel="noreferrer" className="mt-5 flex justify-center rounded-full border border-[#173d38]/25 px-5 py-3 text-sm font-semibold text-[#173d38] hover:bg-[#f1f4ef]">{ar ? "عرض الموقع على Google Maps" : "View on Google Maps"} ↗</a>}
          <Link href={`/${locale}#contact`} className="mt-3 flex justify-center rounded-full bg-[#173d38] px-5 py-3 text-sm font-semibold text-white hover:bg-[#24564e]">{ar ? "استفسر عن العقار" : "Inquire about this property"}</Link>
        </aside>
      </section>
    </main>
  );
}
