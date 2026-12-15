import { dohaBuildingSystem } from "@/lib/doha-plot-contact";
import { SalesLink } from "./PropertyInterest";
import { DOHA_PROJECT, parcelSalesLink, parcelStatuses, projectName, type Parcel } from "@/lib/parcel-plan";

export function ParcelFacts({ parcel, locale, compact = false, extra = false, hideStatus = false }: { parcel: Parcel; locale: "ar" | "en"; compact?: boolean; extra?: boolean; hideStatus?: boolean }) {
  const ar = locale === "ar";
  const fields: Array<[string, string | number | undefined | null]> = [
    [ar ? "المشروع" : "Project", projectName(parcel, locale)],
    [ar ? "رقم القطعة" : "Plot number", parcel.plot_number],
    [ar ? "البلوك" : "Block", parcel.block_number],
    [ar ? "المساحة" : "Area", parcel.area_m2 > 0 ? `${parcel.area_m2.toLocaleString(locale)} ${ar ? "م²" : "m²"}` : null],
    [ar ? "سعر المتر" : "Price per m²", parcel.price !== null && parcel.area_m2 > 0 ? (parcel.price / parcel.area_m2).toLocaleString(locale, { style: "currency", currency: "SAR" }) : null],
    [ar ? "السعر الإجمالي" : "Total price", parcel.price?.toLocaleString(locale, { style: "currency", currency: "SAR" })],
    [ar ? "الحالة" : "Status", hideStatus ? null : parcelStatuses[parcel.status]?.[locale]],
    [ar ? "الاستخدام" : "Land use", parcel.metadata.land_use],
    [ar ? "الواجهة" : "Frontage", parcel.metadata.frontage],
    [ar ? "عرض الشارع" : "Street width", parcel.metadata.street_width_m ? `${parcel.metadata.street_width_m} ${ar ? "م" : "m"}` : null],
    [ar ? "الأبعاد" : "Dimensions", parcel.metadata.dimensions],
    [ar ? "الحدود" : "Boundaries", parcel.metadata.boundaries],
    [ar ? "نظام البناء" : "Building system", parcel.project_key === DOHA_PROJECT ? dohaBuildingSystem(parcel.plot_number, locale) : null],
  ];
  return <dl className={compact ? "grid grid-cols-2 gap-x-3 gap-y-2 text-sm" : "grid gap-x-4 gap-y-3 sm:grid-cols-2"}>{(extra ? fields.slice(10) : compact ? [...fields.slice(2,10), fields[12]] : fields).filter(([, value]) => value != null && value !== "").map(([label, value]) =>
    <div key={label} className="min-w-0 border-b border-stone pb-2"><dt className="text-xs text-ink-soft">{label}</dt><dd className={`mt-1 break-words font-semibold ${label === (ar ? "السعر الإجمالي" : "Total price") ? (compact ? "text-lg font-bold tabular-nums text-sea" : "text-2xl lg:text-3xl font-bold tabular-nums text-sea") : label === (ar ? "سعر المتر" : "Price per m²") ? (compact ? "text-base tabular-nums" : "text-lg tabular-nums") : ""}`}>{value}</dd></div>
  )}</dl>;
}

export function ParcelSales({ parcel, locale, whatsapp, origin, track = false }: { parcel: Parcel; locale: "ar" | "en"; whatsapp: string | null; origin: string; track?: boolean }) {
  const url = parcelSalesLink(whatsapp, parcel, locale, new URL(`/${locale}/properties/${parcel.id}`, origin).toString());
  return url ? <SalesLink locale={locale} id={parcel.id} url={url} track={track} label={locale === "ar" ? "تواصل مع المبيعات" : "Contact sales"} /> : null;
}
