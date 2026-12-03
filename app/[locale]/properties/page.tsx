import Link from "next/link";
import { isAwaedPreview } from "@/lib/preview-site";
import PropertyFavorite from "@/components/PropertyFavorite";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/server";
import { isLocale } from "@/lib/i18n";
import { isProjectKey, parcelStatuses, type ParcelStatus } from "@/lib/parcel-plan";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const title = locale === "ar" ? "العقارات والأراضي" : "Properties & Land";
  const description = locale === "ar" ? "استعرض العقارات والأراضي المنشورة وتفاصيلها وصورها ومواقعها." : "Browse published properties and land listings, with details, photos and map locations.";
  return { title, description, alternates: { canonical: `/${locale}/properties` }, openGraph: { title, description } };
}

type Property = {
  id: string; title: string | null; plot_number: string; block_number: string;
  area_m2: number; price: number | null; status: ParcelStatus;
  location_label: string | null; cover_image_url: string | null; description: string | null;
};

export default async function PropertiesPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const filters = await searchParams;
  const value = (key: string) => typeof filters[key] === "string" ? filters[key] as string : "";
  const project = value("project");
  const natural = value("q").slice(0, 200);
  const normalized = natural.replace(/ـ/g, "").replace(/[٠-٩۰-۹]/g, d => String("٠١٢٣٤٥٦٧٨٩".includes(d) ? "٠١٢٣٤٥٦٧٨٩".indexOf(d) : "۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/٫/g, ".").replace(/٬/g, "").replace(/(\d),(?=\d{3}(?:\D|$))/g, "$1").replace(/[أإآ]/g, "ا").replace(/[\u064b-\u065f]/g, "").toLowerCase();
  const amount = (n: string, unit?: string) => String(Number(n) * (unit === "مليون" || unit === "million" ? 1000000 : unit === "الف" || unit === "thousand" ? 1000 : 1));
  const moneyText = normalized.replace(/(?:مساحة|مساحتها|area)\s*(?:اقل من|under)\s*\d+(?:\.\d+)?/gu, "");
  const money = moneyText.match(/(?:ميزانيتي|ميزانية|بحدود|بحد اقصى|سعرها|السعر|budget|max price)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(مليون|million|الف|thousand)?/u);
  const areaRange = normalized.match(/(?:مساحة|مساحتها|area)\s*(?:من|بين|from|between)?\s*(\d+(?:\.\d+)?)\s*(?:الى|و|to|and|-)\s*(\d+(?:\.\d+)?)/u);
  const area = normalized.match(/(?:مساحة|مساحتها|area)\s*(?:فوق|من|at least|اقل من|under)?\s*(\d+(?:\.\d+)?)/u);
  const upperArea = /(?:مساحة|مساحتها|area)\s*(?:اقل من|under)/u.test(normalized);
  const naturalStatus = /غير مطروح|\bunlisted\b/u.test(normalized) ? "not_offered" : /غير متاح|not available|unavailable/u.test(normalized) ? "" : /محجوز|reserved/u.test(normalized) ? "reserved" : /مباع|(?:\bsold\b)/u.test(normalized) ? "sold" : /متاح|\bavailable\b/u.test(normalized) ? "available" : "";
  const statusValue = value("status");
  const status = (statusValue === "unlisted" ? "not_offered" : statusValue) || naturalStatus;
  const budget = value("budget") || (money ? amount(money[1], money[2]) : /مليونين ونص|مليونين ونصف/u.test(normalized) ? "2500000" : /مليونين/u.test(normalized) ? "2000000" : "");
  const minArea = value("area") || areaRange?.[1] || (!upperArea ? area?.[1] : "") || "";
  const maxArea = value("maxArea") || areaRange?.[2] || (upperArea ? area?.[1] : "") || "";
  const sort = value("sort") || (/ارخص|الاقل سعرا|cheapest/u.test(normalized) ? "price" : /اكبر مساحة|largest/u.test(normalized) ? "area" : "");
  const plot = (value("plot") || normalized.match(/(?:قطعة|القطعة|plot)\s*(?:رقم|number|#)?\s*(\d+)/u)?.[1] || "").trim().slice(0, 40);
  const block = (value("block") || normalized.match(/(?:بلك|بلوك|block)\s*(?:رقم|number|#)?\s*(\d+)/u)?.[1] || "").trim().slice(0, 40);
  const validNumber = (v: string) => v.trim() !== "" && Number.isFinite(Number(v)) && Number(v) >= 0;
  const ar = locale === "ar";
  let properties: Property[] = [];
  let loadFailed = false;
  try {
    const supabase = createPublicClient();
    let query = supabase.from("plots")
      .select("id,title,plot_number,block_number,area_m2,price,status,location_label,cover_image_url,description")
      .eq("is_published", true).eq("is_demo", false);
    if (isProjectKey(project)) query = query.eq("project_key", project);
    if (Object.hasOwn(parcelStatuses, status)) query = query.eq("status", status);
    if (plot) query = query.eq("plot_number", plot);
    if (block) query = query.eq("block_number", block);
    if (validNumber(budget)) query = query.lte("price", Number(budget));
    if (validNumber(minArea)) query = query.gte("area_m2", Number(minArea));
    if (validNumber(maxArea)) query = query.lte("area_m2", Number(maxArea));
    const { data, error } = await (sort === "price" ? query.order("price", { ascending: true, nullsFirst: false }) : sort === "area" ? query.order("area_m2", { ascending: false }) : query.order("created_at", { ascending: false })).order("id");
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
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F5F2ED]">
      <section className="awaed-editorial-banner bg-[#042A46] px-5 py-20 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold tracking-[.18em] text-[#F7CE1C]">{ar ? "اكتشف العقارات" : "DISCOVER PROPERTIES"}</p>
          <h1 className="mt-3 text-4xl font-light sm:text-6xl">{ar ? "الأراضي والعقارات" : "Properties & Land"}</h1>
          <p className="mt-3 max-w-2xl leading-8 text-white/90">{ar ? "تصفح العقارات المنشورة وتعرّف على مواصفاتها ومواقعها." : "Explore published listings and review their specifications and locations."}</p>
          <Link href={`/${locale}/favorites`} className="mt-4 inline-block font-semibold text-[#F7CE1C] underline">{ar ? "المفضلة والمقارنة" : "Favorites and comparison"}</Link>
          <p className="mt-5 text-sm text-white/60">{ar ? `${properties.length} عقار منشور` : `${properties.length} published listings`}</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
        {project === "doha-hills" && isAwaedPreview() && <Link className="mb-5 inline-block font-semibold underline" href={`/${locale}/projects/doha-hills${/^(?:[1-9]|[1-6][0-9]|7[01])$/.test(plot) ? "?plot=" + plot : ""}#project-plan`}>{ar ? "المخطط السكني المرجعي والأسعار المبدئية" : "Reference residential plan and preliminary pricing"}</Link>}
        <form method="get" className="mb-5 grid gap-3 rounded-none border bg-white p-5">
          {isProjectKey(project) && <input type="hidden" name="project" value={project} />}
          <label className="grid gap-2 font-semibold">{ar ? "البحث باللغة الطبيعية (تجريبي)" : "Natural language search (beta)"}<input name="q" maxLength={200} defaultValue={natural} list="natural-search-examples" placeholder={ar ? "ميزانيتي 2.5 مليون مساحة 720 متاح" : "budget 2.5 million area 720 available"} className="rounded-none border p-3" /></label>
          <datalist id="natural-search-examples">{(ar ? ["ميزانيتي 2.5 مليون", "مساحة بين 600 و800", "ارخص ارض متاحة", "قطعة رقم 25"] : ["budget 2.5 million", "area between 600 and 800", "cheapest available", "plot 25"]).map(example => <option key={example} value={example} />)}</datalist>
          <p className="text-sm">{ar ? "يدعم الميزانية ونطاق المساحة والحالة ورقم القطعة والبلك والترتيب. راجع الفلاتر المستخرجة؛ المواصفات الأخرى لا تُطبق." : "Supports budget, area range, status, plot and block numbers, and sorting. Review extracted filters; other specifications are not applied."}</p>
          <button className="rounded-none bg-[#042A46] p-3 font-bold text-white">{ar ? "بحث" : "Search"}</button>
        </form>
        <form method="get" className="mb-8 grid gap-4 rounded-none border border-[#DCE5EB] bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
          {isProjectKey(project) && <input type="hidden" name="project" value={project} />}
          <label className="grid gap-2 text-sm font-semibold">{ar ? "رقم القطعة" : "Plot number"}<input name="plot" maxLength={40} defaultValue={plot} className="rounded-none border p-3" /></label>
          <label className="grid gap-2 text-sm font-semibold">{ar ? "رقم البلك" : "Block number"}<input name="block" maxLength={40} defaultValue={block} className="rounded-none border p-3" /></label>
          <label className="grid gap-2 text-sm font-semibold">{ar ? "الحالة" : "Status"}<select name="status" defaultValue={status} className="rounded-none border p-3"><option value="">{ar ? "الكل" : "All"}</option>{Object.entries(parcelStatuses).map(([key, value]) => <option value={key} key={key}>{value[locale]}</option>)}</select></label>
          <label className="grid gap-2 text-sm font-semibold">{ar ? "أقصى سعر (ر.س)" : "Maximum price (SAR)"}<input name="budget" type="number" min="0" defaultValue={budget} className="rounded-none border p-3" /></label>
          <label className="grid gap-2 text-sm font-semibold">{ar ? "أقل مساحة (م²)" : "Minimum area (m²)"}<input name="area" type="number" min="0" step="any" defaultValue={minArea} className="rounded-none border p-3" /></label>
          <label className="grid gap-2 text-sm font-semibold">{ar ? "أقصى مساحة (م²)" : "Maximum area (m²)"}<input name="maxArea" type="number" min="0" step="any" defaultValue={maxArea} className="rounded-none border p-3" /></label>
          <label className="grid gap-2 text-sm font-semibold">{ar ? "الترتيب" : "Sort"}<select name="sort" defaultValue={sort} className="rounded-none border p-3"><option value="">{ar ? "الأحدث" : "Newest"}</option><option value="price">{ar ? "الأقل سعرًا" : "Lowest price"}</option><option value="area">{ar ? "الأكبر مساحة" : "Largest area"}</option></select></label>
          <button className="rounded-none bg-[#042A46] p-3 font-bold text-white">{ar ? "تطبيق الفلاتر" : "Apply filters"}</button>
          <Link href={`/${locale}/properties${isProjectKey(project) ? "?project=" + project : ""}`} className="p-3 text-center underline">{ar ? "مسح الفلاتر" : "Clear filters"}</Link>
        </form>
        {loadFailed ? <div role="alert" className="rounded-none border border-amber-200 bg-amber-50 p-6 text-amber-900">{ar ? "تعذر تحميل العقارات حاليًا. حاول مرة أخرى لاحقًا." : "Listings are temporarily unavailable. Please try again later."}</div> :
        properties.length === 0 ? <div className="rounded-none border border-dashed border-[#DCE5EB] bg-white px-6 py-16 text-center"><h2 className="text-xl font-bold text-[#174D70]">{ar ? "لا توجد عقارات مطابقة" : "No matching listings"}</h2><p className="mt-3 text-sm leading-7 text-[#456074]">{ar ? "جرّب زيادة الميزانية أو توسيع نطاق المساحة أو إزالة بعض الفلاتر." : "Try increasing your budget, widening the area range, or removing filters."}</p></div> :
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {properties.map((property) => <article key={property.id} className="overflow-hidden rounded-none border border-[#E8EEF2] bg-white transition hover:border-[#042A46]/40">
            <div className="relative aspect-[16/10] bg-[#E8EEF2]">
              {property.cover_image_url ? <img src={property.cover_image_url} alt={property.title ?? (ar ? "صورة العقار" : "Property image")} loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-[#456074]">{ar ? "الصورة ستضاف قريبًا" : "Property photo coming soon"}</div>}
              <span className="absolute start-3 top-3 rounded-none bg-white/95 px-3 py-1 text-xs font-semibold text-[#174D70]">{parcelStatuses[property.status]?.[locale]}</span>
            </div>
            <div className="p-5">
              <h2 className="text-lg font-bold text-[#174D70]">{property.title || (ar ? `قطعة ${property.plot_number}` : `Plot ${property.plot_number}`)}</h2>
              <p className="mt-2 text-sm text-[#456074]">{property.location_label || (ar ? "الموقع يحدد عند الاستفسار" : "Location available on inquiry")}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-[#E8EEF2] py-4 text-sm">
                <div><dt className="text-[#456074]">{ar ? "المساحة" : "Area"}</dt><dd className="mt-2 text-2xl lg:text-3xl font-bold tabular-nums text-[#174D70]">{Number(property.area_m2).toLocaleString(ar ? "ar-SA" : "en-US")} {ar ? "م²" : "m²"}</dd></div>
                <div><dt className="text-[#456074]">{ar ? "السعر" : "Price"}</dt><dd className="mt-1 font-semibold text-[#174D70]">{property.price == null ? (ar ? "عند الاستفسار" : "On request") : `${Number(property.price).toLocaleString(ar ? "ar-SA" : "en-US")} ${ar ? "ر.س" : "SAR"}`}</dd></div>
              </dl>
              <Link href={`/${locale}/properties/${property.id}`} className="mt-4 inline-flex rounded-none bg-[#174D70] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#174D70]">{ar ? "عرض التفاصيل" : "View details"} ↗</Link>
              <PropertyFavorite id={property.id} ar={ar} />
            </div>
          </article>)}
        </div>}
      </section>
    </main>
  );
}
