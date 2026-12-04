import { InquiryForm } from "@/components/InquiryForm";
import { getDictionary } from "@/lib/dictionaries";
import { projectName } from "@/lib/parcel-plan";
import { PropertyView } from "@/components/PropertyInterest";
import Link from "next/link";
import PropertyCostCalculator from "@/components/PropertyCostCalculator";
import PropertyFavorite from "@/components/PropertyFavorite";
import { findSimilarProperties, getPublicProperty } from "@/lib/public-property";
import { getSiteUrl } from "@/lib/site-url";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { ParcelFacts, ParcelSales } from "@/components/ParcelFacts";
import { getSalesWhatsapp } from "@/lib/public-plan";
import { parcelStatuses } from "@/lib/parcel-plan";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale, id } = await params;
  if (!isLocale(locale)) return {};
  const property = await getPublicProperty(id);
  if (!property) return { title: locale === "ar" ? "العقار غير موجود" : "Property not found" };
  const title = property.title || (locale === "ar" ? `قطعة ${property.plot_number}` : `Plot ${property.plot_number}`);
  const description = property.description?.slice(0, 160) || (locale === "ar" ? "تفاصيل العقار ومواصفاته وموقعه." : "Property details, specifications and location.");
  return { title, description, alternates: { canonical: `/${locale}/properties/${id}` }, openGraph: { title, description, images: property.cover_image_url ? [property.cover_image_url] : [] } };
}

export default async function PropertyDetailsPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const [property, whatsapp] = await Promise.all([getPublicProperty(id), getSalesWhatsapp()]);
  if (!property) notFound();
  const parcel = property;
  const ar = locale === "ar";
  const track = process.env.AWAED_RATE_LIMIT_BACKEND === "durable-object";
  const similar = await findSimilarProperties(parcel);
  const title = property.title || (ar ? `قطعة ${property.plot_number}` : `Plot ${property.plot_number}`);
  const gallery = [...new Set([property.cover_image_url, ...(property.gallery_images ?? [])].filter((url): url is string => Boolean(url)))].slice(0, 31);
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(`${title}\n${getSiteUrl()}/${locale}/properties/${id}`)}`;
  const status = parcelStatuses[property.status]?.[locale];

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F6F8FA]">
      {track && <PropertyView id={id} />}
      <section className="bg-[#042A46] px-5 py-10 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <Link href={`/${locale}/properties`} className="text-sm text-white/70 hover:text-white">← {ar ? "العودة إلى العقارات" : "Back to properties"}</Link>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs font-bold tracking-[.18em] text-[#F7CE1C]">{ar ? "تفاصيل العقار" : "PROPERTY DETAILS"}</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h1>{property.location_label && <p className="mt-2 text-white/65">{property.location_label}</p>}</div>
            <span className="rounded-full border border-white/20 px-4 py-2 text-sm">{status}</span>
          </div>
        </div>
      </section>
      <section className={`mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:px-12 ${gallery.length || property.description ? "lg:grid-cols-[1.35fr_.65fr]" : ""}`}>
        {(gallery.length > 0 || property.description) && <div>
          {gallery.length ? <div className="grid gap-4 sm:grid-cols-2">
            {gallery.map((url,index)=><div key={url} className={index===0?"overflow-hidden rounded-2xl bg-[#E8EEF2] sm:col-span-2": "overflow-hidden rounded-2xl bg-[#E8EEF2]"}>
              <img src={url} alt={ar ? `صورة ${index+1} للعقار ${title}` : `Property photo ${index+1} for ${title}`} loading={index===0?"eager":"lazy"} className={index===0?"max-h-[560px] w-full object-cover":"aspect-[4/3] w-full object-cover"} />
            </div>)}
          </div> : null}
          {property.description && <div className="mt-8 rounded-2xl border border-[#E8EEF2] bg-white p-6">
            <h2 className="text-xl font-bold text-[#174D70]">{ar ? "وصف العقار" : "Property description"}</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-8 text-[#456074]">{property.description}</p>
          </div>}
        </div>}
        <aside className="h-fit rounded-2xl border border-[#E8EEF2] bg-white p-6">
          <h2 className="text-xl font-bold text-[#174D70]">{ar ? "مواصفات العقار" : "Specifications"}</h2>
          <div className="mt-5"><ParcelFacts parcel={parcel} locale={locale} /></div>
          <div className="mt-4"><ParcelSales parcel={parcel} locale={locale} whatsapp={whatsapp} origin={getSiteUrl()} track={track} /></div>
          {property.google_maps_url && <a href={property.google_maps_url} target="_blank" rel="noreferrer" className="mt-5 flex justify-center rounded-full border border-[#174D70]/25 px-5 py-3 text-sm font-semibold text-[#174D70] hover:bg-[#F6F8FA]">{ar ? "عرض الموقع على Google Maps" : "View on Google Maps"} ↗</a>}
          <Link className="mt-3 block text-center underline" href={`/${locale}/properties/${id}/sheet`}>{ar ? "البطاقة العقارية PDF" : "Property PDF sheet"}</Link>
          <PropertyFavorite id={property.id} ar={ar} />
          {property.price != null && Number.isFinite(property.price) && property.price > 0 && <PropertyCostCalculator price={property.price} ar={ar} />}
          <a href={shareUrl} target="_blank" rel="noopener noreferrer" className="mt-3 flex justify-center rounded-full border border-[#174D70]/25 px-5 py-3 text-sm font-semibold text-[#174D70]">{ar ? "مشاركة عبر واتساب" : "Share via WhatsApp"}</a>
          <details className="mt-3">
            <summary className="cursor-pointer rounded-full bg-[#174D70] px-5 py-3 text-center text-sm font-semibold text-white">{ar ? "استفسر عن العقار" : "Inquire about this property"}</summary>
            <InquiryForm locale={locale} labels={getDictionary(locale).home.inquiryForm} plotId={parcel.id}
              initialMessage={ar ? `السلام عليكم، أرغب في الاستفسار عن القطعة رقم ${parcel.plot_number}، بلوك ${parcel.block_number}، في مشروع ${projectName(parcel, locale)}. أرجو تزويدي بالتفاصيل.` : `Hello, I would like to enquire about plot ${parcel.plot_number}, block ${parcel.block_number}, in ${projectName(parcel, locale)}. Please send me further details.`} />
          </details>
        </aside>
      </section>
      {parcel.project_key === "doha-hills" && <section className="mx-auto max-w-7xl space-y-8 px-5 pb-12 sm:px-8 lg:px-12">
        <div><p className="text-xs font-bold tracking-widest text-[#A68B48]">DOHA HILLS</p><h2 className="mt-2 text-2xl font-bold text-[#042A46]">{ar?"اكتشف مشروع الدوحة هيلز":"Discover Doha Hills"}</h2><Link href={`/${locale}/masterplan`} className="mt-4 inline-block rounded-full bg-[#042A46] px-6 py-3 text-white">{ar?"استكشف المخطط التفاعلي":"Explore the interactive masterplan"}</Link></div>
        {[{title:ar?"صور المشروع الواقعية":"Actual project photographs",files:["site-overview.webp","site-roads.webp","site-center.webp"]},{title:ar?"التصورات المستقبلية للمشروع":"Future project concepts",files:["concept-overview.webp","concept-park.webp","concept-street.webp"]}].map((group,i)=><div key={group.title}><h3 className="mb-3 text-xl font-bold text-[#042A46]">{group.title}</h3>{i===1&&<p className="mb-3 text-sm text-[#456074]">{ar?"تصورات معمارية توضيحية وليست صورًا للتنفيذ الفعلي.":"Illustrative architectural concepts, not completed construction."}</p>}<div className="grid gap-4 sm:grid-cols-3">{group.files.map((file,index)=><img key={file} src={"/doha-hills/"+file} alt={group.title+" "+(index+1)} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover"/>)}</div></div>)}
      </section>}
      {!!similar.length && <section className="mx-auto max-w-7xl px-5 pb-10 sm:px-8 lg:px-12">
        <h2 className="mb-3 text-xl font-bold">{ar ? "قطع مشابهة" : "Similar plots"}</h2>
        <ul className="grid gap-3 sm:grid-cols-3">{similar.map((item) => <li key={item.id} className="rounded-xl border border-stone bg-white p-4">
          <Link className="font-semibold underline" href={`/${locale}/properties/${item.id}`}>{item.title || `${ar ? "قطعة" : "Plot"} ${item.plot_number} · ${item.block_number}`}</Link>
          <p className="mt-1 text-sm">{Number(item.area_m2).toLocaleString(locale)} m² · {parcelStatuses[item.status]?.[locale]}</p>
        </li>)}</ul>
      </section>}
    </main>
  );
}
