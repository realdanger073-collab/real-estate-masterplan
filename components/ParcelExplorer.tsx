"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DOHA_PROJECT, parcelStatuses, projectName, type Parcel } from "@/lib/parcel-plan";
import { ParcelFacts, ParcelSales } from "./ParcelFacts";
import { Roadmap, type ProjectMarker } from "./Roadmap";

const input = "w-full rounded-lg border border-stone bg-white px-3 py-2 text-sm text-ink";

export function ParcelExplorer({ parcels, locale, whatsapp, origin, unavailable, projectOnly, locationReference, overviewProjects, initialMapOpen = false }: {
  parcels: Parcel[]; locale: "ar" | "en"; whatsapp: string | null; origin: string;
  unavailable: boolean; projectOnly?: string; locationReference?: { id: number; lng: number; lat: number }[];
  overviewProjects?: ProjectMarker[];
  initialMapOpen?: boolean;
}) {
  const ar = locale === "ar";
  const projects = new Map(parcels.map(parcel => [parcel.project_key, projectName(parcel, locale)]));
  const [selected, setProject] = useState(projects.has(DOHA_PROJECT) ? DOHA_PROJECT : projects.keys().next().value ?? DOHA_PROJECT);
  const project = projectOnly ?? selected;
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [minArea, setMinArea] = useState("");
  const [maxArea, setMaxArea] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [active, setActive] = useState<Parcel | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [mapRequested, setMapRequested] = useState(initialMapOpen);
  const dialog = useRef<HTMLDialogElement>(null);
  const filtered = useMemo(() => {
    const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    return parcels.filter(parcel => {
      const identity = `${parcel.plot_number} ${parcel.block_number}`.toLocaleLowerCase();
      return parcel.project_key === project && words.every(word => identity.includes(word))
        && (!status || parcel.status === status)
        && (!minArea || parcel.area_m2 >= Number(minArea)) && (!maxArea || parcel.area_m2 <= Number(maxArea))
        && ((!minPrice && !maxPrice) || (parcel.price !== null
          && (!minPrice || parcel.price >= Number(minPrice)) && (!maxPrice || parcel.price <= Number(maxPrice))));
    });
  }, [parcels, project, query, status, minArea, maxArea, minPrice, maxPrice]);
  const knownShapes = useMemo(() => filtered.filter(parcel => parcel.geometry), [filtered]);
  const projectShapes = useMemo(() => parcels.filter(parcel => parcel.project_key === project && parcel.geometry), [parcels, project]);
  const reference = project === DOHA_PROJECT && !projectShapes.length ? locationReference : undefined;
  const select = useCallback((parcel: Parcel) => {
    setActive(parcel);
    setDetailsOpen(true);
  }, []);
  useEffect(() => { if (active && detailsOpen && !dialog.current?.open) dialog.current?.showModal(); }, [active, detailsOpen]);

  if (unavailable && !reference && !overviewProjects) return <p role="alert" className="rounded-2xl border border-stone bg-white p-6 text-ink-soft">{ar ? "تعذر تحميل المخطط الآن. حاول مرة أخرى لاحقًا." : "The plan could not load. Try again later."}</p>;
  if (parcels.length === 0 && !reference && !overviewProjects) return <p className="rounded-2xl border border-stone bg-white p-6 text-ink-soft">{ar ? "ستظهر القطع وحدودها بعد اعتمادها ونشرها." : "Parcels and boundaries will appear after approval and publication."}</p>;

  return (
    <section aria-label={ar ? "استكشاف القطع" : "Parcel explorer"} className="overflow-hidden rounded-3xl border border-stone bg-white">
      {unavailable && <p role="alert" className="px-4 py-3 text-sm text-ink-soft">{ar ? "تعذر تحميل سجلات القطع." : "Parcel records could not load."}</p>}
      {parcels.length > 0 && <>
        <ul aria-label={ar ? "مفتاح الحالات" : "Status legend"} className="flex flex-wrap gap-x-5 gap-y-2 border-y border-stone px-4 py-3 text-xs font-semibold">
          {Object.values(parcelStatuses).map(item => <li key={item.en} className="flex items-center gap-2"><span aria-hidden="true" className="size-3 rounded-full" style={{ backgroundColor: item.color }} />{item[locale]}</li>)}
        </ul>
      </>}
      {reference && <p className="bg-amber-50 px-4 py-3 text-sm">{ar ? "النقاط تحدد موقع المشروع تقريبًا. تظهر حدود القطع عند اعتمادها ونشرها." : "The points show the approximate project location. Parcel boundaries appear after approval and publication."}</p>}
      {overviewProjects ? (
        <Roadmap locale={locale} parcels={knownShapes} projectParcels={projectShapes} onSelect={select}
          activeParcelId={active?.id} overview projects={overviewProjects} selectedProject={projectOnly} />
      ) : projectShapes.length > 0 || reference ? (
        mapRequested ? <Roadmap reference={reference} locale={locale} parcels={knownShapes} projectParcels={projectShapes}
          onSelect={select} activeParcelId={active?.id} /> :
          <div className="bg-[#F6F8FA] p-5"><button type="button" onClick={() => setMapRequested(true)} className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white">{ar ? "عرض خريطة الطرق" : "Show road map"}</button></div>
      ) : <p className="bg-[#F6F8FA] p-5 text-sm text-ink-soft">{ar ? "خريطة الطرق غير متاحة لهذه النتائج حاليًا." : "The road map is currently unavailable for these results."}</p>}
      {parcels.length > 0 && <><details className="m-3 rounded-lg border border-stone"><summary className="cursor-pointer p-3 text-sm font-semibold">{ar ? "البحث والتصفية" : "Search and filters"}</summary><div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          {!projectOnly && projects.size > 1 && <label className="text-sm font-semibold">{ar ? "المشروع" : "Project"}<select className={input} value={project} onChange={e => setProject(e.target.value)}>{Array.from(projects, ([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>}
          <label className="text-sm font-semibold">{ar ? "رقم القطعة أو البلوك" : "Plot or block number"}<input type="search" className={input} value={query} onChange={e => setQuery(e.target.value)} /></label>
          <label className="text-sm font-semibold">{ar ? "الحالة" : "Status"}<select className={input} value={status} onChange={e => setStatus(e.target.value)}><option value="">{ar ? "كل الحالات" : "All statuses"}</option>{Object.entries(parcelStatuses).map(([value, labels]) => <option key={value} value={value}>{labels[locale]}</option>)}</select></label>
          <label className="text-sm font-semibold">{ar ? "المساحة من (م²)" : "Minimum area (m²)"}<input type="number" min="0" className={input} value={minArea} onChange={e => setMinArea(e.target.value)} /></label>
          <label className="text-sm font-semibold">{ar ? "المساحة إلى (م²)" : "Maximum area (m²)"}<input type="number" min="0" className={input} value={maxArea} onChange={e => setMaxArea(e.target.value)} /></label>
          <label className="text-sm font-semibold">{ar ? "السعر من (ر.س)" : "Minimum price (SAR)"}<input type="number" min="0" className={input} value={minPrice} onChange={e => setMinPrice(e.target.value)} /></label>
          <label className="text-sm font-semibold">{ar ? "السعر إلى (ر.س)" : "Maximum price (SAR)"}<input type="number" min="0" className={input} value={maxPrice} onChange={e => setMaxPrice(e.target.value)} /></label>
        </div></details>
        <div className="p-4">
        <p role="status" className="mb-3 text-sm text-ink-soft">{ar ? `${filtered.length} قطعة` : `${filtered.length} parcels`}</p>
        {filtered.length ? <ul className="grid max-h-[24rem] gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(parcel => <li key={parcel.id}><button type="button" onClick={() => select(parcel)} aria-pressed={parcel.id === active?.id} className="flex w-full items-center justify-between gap-2 rounded-xl border border-stone px-3 py-3 text-start text-sm hover:bg-stone aria-pressed:border-[#A17D19] aria-pressed:bg-[#FFF7D9]"><span className="font-semibold">{ar ? `قطعة ${parcel.plot_number} · بلك ${parcel.block_number}` : `Plot ${parcel.plot_number} · Block ${parcel.block_number}`}</span><span className="text-xs text-ink-soft">{parcelStatuses[parcel.status]?.[locale]}</span></button></li>)}
        </ul> : <p className="text-sm text-ink-soft">{ar ? "لا توجد قطع تطابق عوامل التصفية." : "No parcels match these filters."}</p>}
      </div></>}
      <dialog ref={dialog} aria-labelledby="selected-parcel-title" onClose={() => setDetailsOpen(false)} className="m-auto max-h-[76dvh] w-[min(92vw,22rem)] overflow-y-auto overscroll-contain rounded-2xl border border-[#DCE5EC] bg-white p-4 text-ink shadow-xl backdrop:bg-ink/35">
        {active && <>
          <header className="mb-3 flex items-center justify-between gap-2 border-b border-stone pb-2">
            <h2 id="selected-parcel-title" className="text-base font-bold">{ar ? `تفاصيل القطعة ${active.plot_number}` : `Plot ${active.plot_number} details`}</h2>
            <button type="button" onClick={() => dialog.current?.close()} className="rounded-full border border-stone px-4 py-2 text-sm">{ar ? "إغلاق" : "Close"}</button>
          </header>
          <ParcelFacts parcel={active} locale={locale} compact />
          <details className="mt-3 border-t border-stone pt-2 text-sm"><summary className="cursor-pointer font-semibold">{ar ? "مزيد من التفاصيل والصور" : "More details and photos"}</summary><ParcelFacts parcel={active} locale={locale} extra />{active.description && <p className="mt-4 whitespace-pre-line text-sm leading-7 text-ink-soft">{active.description}</p>}
          {[...new Set([active.cover_image_url, ...(active.gallery_images ?? [])].filter((url): url is string => typeof url === "string" && /^https:\/\//.test(url)))].slice(0, 4).map(url =>
            // eslint-disable-next-line @next/next/no-img-element
            <img key={url} src={url} alt={ar ? `صورة القطعة ${active.plot_number}` : `Plot ${active.plot_number} photo`} loading="lazy" className="mt-3 max-h-52 w-full rounded-xl object-cover" />
          )}
          </details><div className="mt-3 flex flex-wrap items-center gap-2">
            <ParcelSales parcel={active} locale={locale} whatsapp={whatsapp} origin={origin} />
            <Link href={`/${locale}/properties/${active.id}`} className="rounded-lg border border-stone px-3 py-2 text-xs font-semibold">{ar ? "رابط القطعة" : "Plot link"}</Link>
          </div>
        </>}
      </dialog>
    </section>
  );
}
