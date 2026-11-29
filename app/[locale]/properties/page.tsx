import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const title = locale === "ar" ? "العقارات والأراضي" : "Properties & Land";
  const description = locale === "ar" ? "استعرض العقارات والأراضي المنشورة وتفاصيلها وصورها ومواقعها." : "Browse published properties and land listings, with details, photos and map locations.";
  return { title, description, alternates: { canonical: `/${locale}/properties` }, openGraph: { title, description } };
}

type Property = {
  id: string; title: string | null; plot_number: string; block_number: string;
  area_m2: number; price: number | null; status: "available" | "reserved" | "sold";
  location_label: string | null; cover_image_url: string | null; description: string | null;
};

export default async function PropertiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ar = locale === "ar";
  let properties: Property[] = [];
  let loadFailed = false;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("plots")
      .select("id,title,plot_number,block_number,area_m2,price,status,location_label,cover_image_url,description")
      .eq("is_published", true).eq("is_demo", false).order("created_at", { ascending: false });
    if (error) {
      loadFailed = true;
      console.error("Public properties query failed", { code: error.code, message: error.message });
    } else {
      properties = (data ?? []) as Property[];
    }
  } catch (error) {
    loadFailed = true;
    console.error("Public properties page could not connect to Supabase", error);
  }

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#f5f7f3]">
      <section className="bg-[#102c2a] px-5 py-14 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold tracking-[.18em] text-[#d2b783]">{ar ? "اكتشف العقارات" : "DISCOVER PROPERTIES"}</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{ar ? "الأراضي والعقارات" : "Properties & Land"}</h1>
          <p className="mt-3 max-w-2xl leading-8 text-white/70">{ar ? "تصفح العقارات المنشورة وتعرّف على مواصفاتها ومواقعها." : "Explore published listings and review their specifications and locations."}</p>
          <p className="mt-5 text-sm text-white/60">{ar ? `${properties.length} عقار منشور` : `${properties.length} published listings`}</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
        {loadFailed ? <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">{ar ? "تعذر تحميل العقارات حاليًا. حاول مرة أخرى لاحقًا." : "Listings are temporarily unavailable. Please try again later."}</div> :
        properties.length === 0 ? <div className="rounded-3xl border border-dashed border-[#cbd6ca] bg-white px-6 py-16 text-center"><h2 className="text-xl font-bold text-[#173d38]">{ar ? "لا توجد عقارات منشورة حاليًا" : "No published listings yet"}</h2><p className="mt-3 text-sm leading-7 text-[#71817b]">{ar ? "ستظهر العقارات هنا بعد إضافة بياناتها وصورها واعتماد نشرها من الإدارة." : "Listings will appear here after their details and photos are added and approved for publication."}</p></div> :
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {properties.map((property) => <article key={property.id} className="overflow-hidden rounded-2xl border border-[#e1e8df] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="relative aspect-[16/10] bg-[#e8eee7]">
              {property.cover_image_url ? <img src={property.cover_image_url} alt={property.title ?? (ar ? "صورة العقار" : "Property image")} loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-[#71817b]">{ar ? "الصورة ستضاف قريبًا" : "Property photo coming soon"}</div>}
              <span className="absolute start-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#173d38]">{ar ? ({available:"متاح",reserved:"محجوز",sold:"مباع"}[property.status]) : property.status}</span>
            </div>
            <div className="p-5">
              <h2 className="text-lg font-bold text-[#173d38]">{property.title || (ar ? `قطعة ${property.plot_number}` : `Plot ${property.plot_number}`)}</h2>
              <p className="mt-2 text-sm text-[#71817b]">{property.location_label || (ar ? "الموقع يحدد عند الاستفسار" : "Location available on inquiry")}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-[#e7ece6] py-4 text-sm">
                <div><dt className="text-[#71817b]">{ar ? "المساحة" : "Area"}</dt><dd className="mt-1 font-semibold text-[#173d38]">{Number(property.area_m2).toLocaleString(ar ? "ar-SA" : "en-US")} {ar ? "م²" : "m²"}</dd></div>
                <div><dt className="text-[#71817b]">{ar ? "السعر" : "Price"}</dt><dd className="mt-1 font-semibold text-[#173d38]">{property.price == null ? (ar ? "عند الاستفسار" : "On request") : `${Number(property.price).toLocaleString(ar ? "ar-SA" : "en-US")} ${ar ? "ر.س" : "SAR"}`}</dd></div>
              </dl>
              <Link href={`/${locale}/properties/${property.id}`} className="mt-4 inline-flex rounded-full bg-[#173d38] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#24564e]">{ar ? "عرض التفاصيل" : "View details"} ↗</Link>
            </div>
          </article>)}
        </div>}
      </section>
    </main>
  );
}
