"use client";

import { SalesWhatsApp } from "./SalesWhatsApp";
import { normalizeSalesPhone, primarySalesPhone } from "@/lib/sales-contacts";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { dohaDraftId } from "@/lib/doha-draft-id";
import { PropertyView, record } from "./PropertyInterest";
import { parseDohaSearch } from "@/lib/doha-search";
import { parcelStatuses, type Parcel } from "@/lib/parcel-plan";
import { ParcelFacts } from "./ParcelFacts";
import PropertyFavorite from "./PropertyFavorite";
import PropertyCostCalculator from "./PropertyCostCalculator";
import dynamic from "next/dynamic";
import { usePlanViewport } from "./usePlanViewport";
import { usePlanFullscreen } from "./usePlanFullscreen";
import { DeferredPlanMap } from "./DeferredPlanMap";
import { DohaRoadLayout, DohaFacilityLayout } from "./DohaRoadLayout";
import { gisPlots, toPlanPixel } from "@/lib/doha-gis";
import { engineerGridPreviewEnabled, engineerRecordedArea } from "@/lib/doha-grid-preview";
import { CustomerRequestForm } from "./CustomerRequestForm";
import { InquiryForm } from "./InquiryForm";
import type { getDictionary } from "@/lib/dictionaries";
import { residentialTotals, tierColors, type DohaPlot } from "@/lib/doha-residential";

const DohaGeoPlan = dynamic(() => import("./DohaGeoPlan").then((module) => module.DohaGeoPlan), {
  ssr: false,
  loading: () => <div className="h-[calc(100dvh-5rem)] min-h-96 bg-[#F7F3E9]" aria-busy="true" />,
});

export function DohaResidentialExplorer({ locale, initialPlot = "", inventory = [], whatsapp = null, plots, inquiryLabels, origin, deferGeographic = false }: { deferGeographic?: boolean; locale: "ar" | "en"; initialPlot?: string; inventory?: Parcel[]; whatsapp?: string | null; plots: DohaPlot[]; origin: string; inquiryLabels: ReturnType<typeof getDictionary>["home"]["inquiryForm"] }) {
  const ar = locale === "ar";
  const t = (a: string, b: string) => ar ? a : b;
  const [search, setSearch] = useState(initialPlot);
  const [tier, setTier] = useState("");
  const [block, setBlock] = useState("");
  const [selected, setSelected] = useState<number[]>(initialPlot ? [Number(initialPlot)] : []);
  const [inquiry, setInquiry] = useState<number | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(Boolean(initialPlot));
  const details = useRef<HTMLDialogElement>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [geo, setGeo] = useState(!deferGeographic);
  const { zoom, adjustZoom, reset, svgProps, ignoreClick } = usePlanViewport(1600, 1558);
  const [mode, setMode] = useState<"tier" | "sale" | "engineering" | "facilities">("sale");
  const container = useRef<HTMLElement>(null);
  const { fullscreen, toggleFullscreen, fullscreenClass } = usePlanFullscreen(container);
  const query = parseDohaSearch(search);
  const published = new Map(inventory.map((row) => [row.block_number + ":" + row.plot_number, row]));
  const [demo,setDemo]=useState(false); useEffect(()=>{setDemo(window.location.hostname==="awaed-real-estate-preview.realdanger073.workers.dev"&&new URLSearchParams(window.location.search).get("demo")==="1");},[]);
  const listing = (row: { block: number; number: number }) => published.get(row.block + ":" + row.number);
  const statusFor=(row:{block:number;number:number})=>demo?(["available","available","reserved","sold","not_offered"] as const)[row.number%5]:(listing(row)?.status??"not_offered");
  const shown = query.unsupported ? [] : plots.filter((row) => { if(statusFilter!=="all" && statusFor(row)!==statusFilter)return false;
    if (!((query.plot === undefined || row.number === query.plot)
      && (query.block === undefined || row.block === query.block)
      && (query.budget === undefined || row.priceHalalas <= Math.round(query.budget * 100))
      && (query.rateBelow === undefined || row.rate < query.rateBelow)
      && (query.minArea === undefined || row.area >= query.minArea)
      && (query.maxArea === undefined || row.area <= query.maxArea)
      && (!tier || row.tier === Number(tier)) && (!block || row.block === Number(block)))) return false;
    return !query.available || statusFor(row) === "available";
  });
  if (query.sort) shown.sort((a,b) => query.sort === "largest" ? b.area - a.area : a.priceHalalas - b.priceHalalas);
  const visible = new Set(shown.map((row) => row.number));
  const selection = selected.flatMap((id) => plots.find((row) => row.number === id) ?? []);
  const total = residentialTotals(selection);
  const salesPhone = normalizeSalesPhone(whatsapp ?? "") || primarySalesPhone;
  const referenceMode = mode === "engineering" || mode === "facilities";
  const inquiryPlot = selection.find((row) => row.number === inquiry);
  const inquiryMessage = (number: number) => t("أرغب في الاستفسار عن قطعة رقم ", "I would like to enquire about plot ") + number + t(" في مشروع الدوحة هيلز.", " at Doha Hills.");
  useEffect(() => {
    const dialog = details.current;
    if (!dialog) return;
    if (detailsOpen && !dialog.open) dialog.showModal();
    if (!detailsOpen && dialog.open) dialog.close();
  }, [detailsOpen]);
  const fmt = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
  const sharePlots = (rows: DohaPlot[]) => rows.map(row => inquiryMessage(row.number) + "\n" + t("\u0627\u0644\u0645\u0633\u0627\u062d\u0629", "Area") + ": " + fmt(row.area) + " m²\n" + origin + "/" + locale + "/projects/doha-hills?plot=" + row.number + "#project-plan").join("\n\n");
  function select(id: number) {
    setSelected((current) => [id, ...current.filter((value) => value !== id)].slice(0, 3));
    setInquiry(null);
    setDetailsOpen(true);
  }
  function removePlot(id: number) {
    setSelected((current) => current.filter((value) => value !== id));
    if (inquiry === id) setInquiry(null);
    if (selected.length === 1) setDetailsOpen(false);
  }
  function clearFilters() {
    setSearch("");
    setTier("");
    setBlock("");
    setStatusFilter("all");
  }

  return <section aria-label={t("المخطط السكني", "Residential plan")} ref={container} className={`awaed-map-workspace ${geo ? "space-y-2 bg-white" : "space-y-4 rounded-2xl border border-stone bg-white p-4"} ${fullscreenClass}`}>
    <p className={`${geo?"hidden":""} rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-950`}>{t("المخطط غير معتمد مساحيًا. الألوان للفئات السعرية الأولية.", "Not a certified survey. Colors indicate pricing tiers.")}</p>
    {!geo && mode === "sale" && <div className="flex flex-wrap gap-3 text-sm">{Object.entries(parcelStatuses).map(([key,value])=><span key={key} className="flex items-center gap-1"><i className="size-3 rounded" style={{ backgroundColor:value.color }} />{key==="not_offered" ? t("غير مطروحة أو غير معتمدة", "Not offered or unverified") : value[locale]}</span>)}</div>}
    {mode === "facilities" && <p className="text-sm">{t("عروض الطرق غير مؤكدة.", "Road widths are unconfirmed.")}</p>}
    {mode === "tier" && <div className="flex flex-wrap gap-3 text-sm">{tierColors.map((color, i) => <div className="flex items-center gap-1" key={color}><span className="size-4 rounded border border-slate-600" style={{ background: color }} />{t("الفئة", "Tier")} {i+1}</div>)}</div>}
    <div className={`${geo?"hidden":"flex"} flex-wrap items-center gap-2 [&_button]:rounded-lg [&_button]:bg-[#042A46] [&_button]:px-3 [&_button]:py-2 [&_button]:text-white [&_button:disabled]:opacity-50`}>
      <button type="button" disabled={zoom >= 8} onClick={() => adjustZoom(1.5)}>{t("تكبير", "Zoom in")}</button>
      <button type="button" disabled={zoom <= 1} onClick={() => adjustZoom(1 / 1.5)}>{t("تصغير", "Zoom out")}</button>
      <button type="button" onClick={reset}>{t("إعادة ضبط", "Reset view")}</button>
      <a href="/doha-residential-reference.webp" className="inline-flex min-h-11 items-center px-2 underline" target="_blank" rel="noreferrer">{t("صورة المخطط الهندسي", "Masterplan image")}</a>
      <button type="button" aria-pressed={fullscreen} onClick={() => void toggleFullscreen()}>{fullscreen ? t("إنهاء ملء الشاشة", "Exit full screen") : t("ملء الشاشة", "Full screen")}</button>
    </div>
    {deferGeographic && <button type="button" aria-pressed={geo} className="inline-flex min-h-11 items-center rounded-lg border border-stone bg-white px-4 py-2 text-sm font-semibold text-ink" onClick={() => setGeo(v => !v)}>{geo ? t("عرض المخطط الهندسي المحلي", "Show local engineering plan") : t("عرض الخريطة الجغرافية", "Show geographic map")}</button>}
    <div>
    {demo && <p className="bg-amber-100 px-3 py-2 text-sm font-bold text-amber-950">{t("بيانات تجريبية — حالات البيع افتراضية", "Demo data — simulated sale statuses")}</p>}
    {geo ? <><DeferredPlanMap><DohaGeoPlan ar={ar} onSelect={select}
      fullscreen={fullscreen} toggleFullscreen={() => void toggleFullscreen()} onUnavailable={() => setGeo(false)}
      items={plots.map(plot => ({ plot, enabled: visible.has(plot.number), picked: selected.includes(plot.number),
        color: mode === "tier" ? tierColors[plot.tier - 1] : parcelStatuses[statusFor(plot)].color }))} /></DeferredPlanMap>
      <p className="px-2 py-1 text-xs text-ink-soft">{t("إسناد الشوارع والأبعاد تقريبي.", "Road and dimension alignment is approximate.")}</p>{engineerGridPreviewEnabled && <p className="px-2 py-1 text-xs text-ink-soft">{t("معاينة إحداثيات كروكي المهندس — 14 ديسمبر 2026. المساحات الهندسية مرجعية والإسناد الجغرافي تجريبي غير معتمد مساحيًا.", "Engineer plan coordinate preview — 14 December 2026. Engineering areas are reference values; geographic alignment is provisional and not a certified survey.")}</p>}</> : <svg aria-label={t("حدود القطع السكنية المرجعية", "Reference residential plot boundaries")} className={`aspect-[1600/1558] h-auto max-h-[80dvh] w-full rounded-xl border bg-slate-50 ${zoom > 1 ? "cursor-grab touch-none active:cursor-grabbing" : "touch-none"}`}
      {...svgProps}>
      {referenceMode ? <><image href="/doha-residential-reference.webp" width="1600" height="1558" /><DohaFacilityLayout ar={ar} /></> : <DohaRoadLayout ar={ar} />}
      {plots.map((row) => {
        const gis = gisPlots.get(row.number);
        const ring = gis ? gis.geometry.coordinates[0].map(toPlanPixel) : row.ring;
        const center = gis ? toPlanPixel(gis.properties.label) : row.label;
        const enabled = visible.has(row.number);
        const picked = selected.includes(row.number);
        const status = statusFor(row);
        const fill = mode === "sale" ? parcelStatuses[status].color : mode === "tier" ? tierColors[row.tier - 1] : "#D4E7ED";
        const label = t("القطعة", "Plot") + " " + row.number + " · " + t("البلوك", "Block") + " " + row.block;
        return <g key={row.number} role={enabled ? "button" : undefined} tabIndex={enabled ? 0 : undefined} aria-label={enabled ? label : undefined} aria-pressed={enabled ? picked : undefined}
          onClick={enabled ? () => { if (!ignoreClick.current) select(row.number); } : undefined}
          onKeyDown={enabled ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(row.number); } } : undefined} className={enabled ? "cursor-pointer hover:[&_polygon]:stroke-[#042A46] focus:[&_polygon]:stroke-[#042A46] focus:[&_polygon]:stroke-2" : undefined}>
          <polygon points={ring.map((position) => position.join(",")).join(" ")} fill={fill}
            fillOpacity={picked ? .95 : enabled ? (referenceMode ? .13 : .92) : .16} stroke={picked ? "#042A46" : "#475569"} strokeOpacity={enabled ? .85 : .24}
            strokeWidth={picked ? 2.5 : 1} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {enabled && (!referenceMode || zoom < 2) && <text x={center[0]} y={center[1]} fontSize="28" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="#FFFDF7" strokeWidth="3" strokeLinejoin="round" fill="#000000" pointerEvents="none">{row.number}</text>}
        </g>;
      })}
    </svg>}
    <p className="text-sm text-ink-soft">{t("اختر القطعة", "Select a plot")}</p>
    </div>
    <div className="flex flex-wrap items-center gap-2 px-1">
      <p role="status" className="me-auto text-sm font-semibold text-ink">{shown.length} {t("قطعة مطابقة", "matching plots")}</p>
      {["all", "available", "reserved", "sold", "not_offered"].map(key => {
        const status = key === "all" ? undefined : parcelStatuses[key as keyof typeof parcelStatuses];
        return <button key={key} type="button" aria-pressed={statusFilter === key} onClick={() => setStatusFilter(key)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-stone px-3 text-xs font-semibold text-ink aria-pressed:border-[#042A46] aria-pressed:bg-[#EEF3F6]">
          {status && <span aria-hidden="true" className="size-2.5 rounded-full border border-black/15" style={{ background: status.color }} />}
          {key === "not_offered" ? t("غير مطروحة أو غير معتمدة", "Not offered or unverified") : status?.[locale] ?? t("الكل", "All")}
        </button>;
      })}
    </div>
    <details className="rounded-xl border border-stone px-4 py-3">
      <summary className="cursor-pointer text-sm font-semibold text-[#042A46]">{t("القطع المطابقة للبحث", "Matching plots")}</summary>
      <ul className="mt-2 flex max-h-52 flex-wrap gap-2 overflow-y-auto">
        {shown.map(row => <li key={row.number}><button type="button" className="min-h-11 rounded-xl border border-stone px-3 text-sm font-semibold"
          aria-pressed={selected.includes(row.number)} onClick={() => select(row.number)}>
          {t("القطعة", "Plot")} {row.number} · {t("البلوك", "Block")} {row.block}
        </button></li>)}
      </ul>
    </details>
    {selection.length > 0 && (
      <button type="button" className="rounded-lg border border-[#042A46] px-4 py-2 text-sm font-semibold" onClick={() => setDetailsOpen(true)}>
        {t("عرض القطع المحددة", "View selected plots")} ({selection.length})
      </button>
    )}
    <dialog ref={details} aria-labelledby="doha-plot-details-title" onClose={() => setDetailsOpen(false)}
      className="fixed inset-0 m-auto max-h-[70dvh] w-[calc(100%-2rem)] max-w-[20rem] sm:max-w-[24rem] overflow-auto overscroll-contain rounded-2xl border border-[#042A46]/15 bg-white text-[#042A46] shadow-xl backdrop:bg-[#031F35]/35">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-[#E0E7EC] bg-white px-3 py-1 text-[#042A46]">
        <h2 id="doha-plot-details-title" className="text-base font-bold">{t("تفاصيل القطع", "Plot details")}</h2>
        <button type="button" autoFocus aria-label={t("إغلاق تفاصيل القطع", "Close plot details")} onClick={() => setDetailsOpen(false)} className="grid size-11 shrink-0 place-items-center rounded-lg text-xl hover:bg-[#F1F5F8] focus-visible:outline-2">×</button>
      </header>
      <div className="space-y-2 px-3 pb-3 pt-2">
      <div className="grid gap-3">{selection.map((row) => <article key={row.number} className="space-y-2 rounded-lg border border-[#E0E7EC] p-3">
        {detailsOpen && <PropertyView id={dohaDraftId(row.number)} />}
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold">{t("القطعة", "Plot")} {row.number} · {t("البلوك", "Block")} {row.block}</h3><span className="inline-flex items-center gap-1.5 rounded-full border border-stone bg-white px-2 py-1 text-xs font-semibold"><span aria-hidden="true" className="size-2 rounded-full" style={{background: parcelStatuses[statusFor(row)].color}} />{parcelStatuses[statusFor(row)][locale]}</span></div>
        <p className="text-sm">{t("المساحة المدونة", "Recorded area")} {fmt(row.area)} {t("م²", "m²")} · {fmt(row.rate)} {t("ر.س/م²", "SAR/m²")}</p>
        {(() => { const area = engineerRecordedArea(row.number); return area !== undefined && Math.abs(area - row.area) > 0.005 ? <p className="text-xs text-ink-soft">{t("مساحة كروكي المهندس (مرجعية)", "Engineer plan area (reference)")}: {fmt(area)} {t("م²", "m²")}</p> : null; })()}
        <p className="flex flex-wrap items-baseline justify-between gap-x-2 font-semibold"><span className="text-xs text-ink-soft">{t("السعر", "Price")}</span><span className="break-words text-lg font-bold tabular-nums text-[#042A46]">{fmt(row.priceHalalas / 100)} {t("ر.س", "SAR")}</span></p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="min-h-11 flex-1 rounded-lg bg-[#042A46] px-2 py-2 text-sm font-semibold text-white" onClick={() => setInquiry(row.number)}>{t("استفسر عن القطعة", "Enquire about this plot")}</button>
          {salesPhone && <SalesWhatsApp locale={locale} phone={salesPhone} message={sharePlots([row])} plotId={listing(row)?.id} label={t("واتساب", "WhatsApp")} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#042A46] px-2 py-2 text-sm font-semibold text-[#042A46]" onSaved={() => record(dohaDraftId(row.number), "whatsapp")} />}
        </div>
        {inquiryPlot?.number === row.number && <details open className="mb-3 rounded-lg border bg-white p-3">
          <summary className="font-semibold">{t("نموذج الاستفسار", "Enquiry form")} · {row.number}</summary>
          <InquiryForm key={row.number} labels={inquiryLabels} locale={locale} plotId={listing(row)?.id} initialMessage={inquiryMessage(row.number)} />
        </details>}
        <details className="text-sm"><summary className="flex min-h-11 cursor-pointer items-center font-semibold">{t("تفاصيل وخيارات إضافية", "More details and options")}</summary><div className="space-y-2 border-t border-[#E0E7EC] pt-2">
        <p>{t("الفئة", "Tier")} {row.tier}</p>
        <details className="mt-1 text-sm"><summary className="cursor-pointer font-semibold">{t("الأبعاد والمصدر", "Dimensions and source")}</summary>{(() => { const source = gisPlots.get(row.number)?.properties; return source?.source_street_width_m !== undefined && source.source_frontage_length_m !== undefined ? <dl className="grid gap-1 text-sm"><div><dt className="inline font-semibold">{t("عرض الشارع حسب المصدر", "Source street width")}: </dt><dd className="inline">{fmt(source.source_street_width_m)} {t("م", "m")}</dd></div><div><dt className="inline font-semibold">{t("طول الواجهة حسب المصدر", "Source frontage length")}: </dt><dd className="inline">{fmt(source.source_frontage_length_m)} {t("م", "m")}</dd></div><p className="text-xs text-ink-soft">{t("طول الواجهة قيمة المصدر وقد تشمل أكثر من واجهة أو قطعة؛ ليست قياسًا مستقلاً لكل ضلع.", "Frontage is the supplied source value and may cover multiple edges or plots; not an independent edge measurement.")}</p></dl> : null; })()}</details>
        <a className="underline" href={"/" + locale + "/projects/doha-hills?plot=" + row.number + "#project-plan"}>{t("رابط القطعة", "Plot permalink")}</a>
        <details className="mt-2 text-sm"><summary className="cursor-pointer font-semibold">{t("المزيد عن القطعة", "More about this plot")}</summary>{(() => {
          const record = listing(row);
          return record ? <div className="mt-2 space-y-2">
            {record.cover_image_url && <img src={record.cover_image_url} alt={record.title ?? row.number.toString()} className="max-h-36 rounded" loading="lazy" />}
            <ParcelFacts parcel={record} locale={locale} />
            <PropertyFavorite id={record.id} ar={ar} />
            {!demo && record.status === "available" && <details>
              <summary className="cursor-pointer font-semibold">{t("رغبة شراء لهذه القطعة", "Purchase interest for this plot")}</summary>
              <CustomerRequestForm locale={locale} project="doha-hills" plotId={record.id} plotNumber={row.number} />
            </details>}
            <Link className="block underline" href={"/" + locale + "/properties/" + record.id}>{t("التفاصيل والقطع المشابهة", "Details and similar listings")}</Link>
            <Link className="block underline" href={"/" + locale + "/properties/" + record.id + "/sheet"}>{t("بطاقة PDF ورمز QR", "PDF fact sheet and QR")}</Link>
          </div> : <p className="text-sm">{t("حالة البيع والأبعاد النظامية غير معتمدة.", "Sale status and official dimensions are unverified.")}</p>;
        })()}</details>
        <details><summary>{t("الحاسبة التقديرية", "Estimate calculator")}</summary><PropertyCostCalculator ar={ar} price={row.priceHalalas / 100} /></details>
        <button type="button" className="mt-2 underline" onClick={() => removePlot(row.number)}>{t("إزالة من المقارنة", "Remove from comparison")}</button></div></details>
      </article>)}</div>
      {selection.length > 1 && <p>{t("مجموع المساحات والأسعار", "Combined area and price")} · {fmt(total.area / 100)} {t("م²", "m²")} · {fmt(total.price / 100)} {t("ر.س", "SAR")}</p>}
      <details className="text-sm"><summary className="flex min-h-11 cursor-pointer items-center font-semibold">{t("خيارات المخطط", "Plan options")}</summary><div className="space-y-2"><Link className="inline-block underline" href={"/" + locale + "/properties?project=doha-hills"}>{t("البحث في العقارات المنشورة", "Search published listings")}</Link>
      {salesPhone && <SalesWhatsApp locale={locale} phone={salesPhone} message={sharePlots(selection)} label={t("استفسار عبر واتساب", "Ask via WhatsApp")} className="block underline" onSaved={() => { for (const id of selected) record(dohaDraftId(id), "whatsapp"); }} />}</div></details>
      </div>
    </dialog>
    <details className="rounded-xl border border-stone px-4 py-3">
      <summary className="cursor-pointer text-sm font-semibold text-[#042A46]">{t("خيارات البحث والعرض", "Search and display options")}</summary>
      <div className="mt-3 space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1">{t("البحث عن قطعة", "Property search")}<input className="rounded border p-2" value={search} maxLength={160} list="doha-search-options" onChange={(event) => setSearch(event.target.value)} />
          <datalist id="doha-search-options">{(ar ? ["قطعة رقم 25","أبغى أرض بحدود مليونين","أرض بين 600 و800 متر","سعر المتر أقل من 3000 ريال","أكبر أرض"] : ["plot 25","budget 2 million","land between 600 and 800 sqm","price per m² below 3000","largest land"]).map((example) => <option value={example} key={example} />)}</datalist></label>
          <label className="grid gap-1">{t("البلوك", "Block")}<select aria-label={t("البلوك", "Block")} className="rounded border p-2" value={block} onChange={(event) => setBlock(event.target.value)}><option value="">{t("الكل", "All")}</option>{Array.from({length:8},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
          <label className="grid gap-1">{t("الفئة السعرية", "Price tier")}<select aria-label={t("الفئة السعرية", "Price tier")} className="rounded border p-2" value={tier} onChange={(event) => setTier(event.target.value)}><option value="">{t("الكل", "All")}</option>{tierColors.map((_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
        </div>
        {query.unsupported && <p role="note" className="rounded bg-amber-50 p-2">{t("تعذر التحقق من بعض المواصفات. جرّب رقم القطعة أو نطاق المساحة أو الميزانية أو سعر المتر.", "Some criteria could not be verified. Try a plot number, area range, budget or rate.")}</p>}
        <label className="flex items-center gap-2">{t("وضع العرض", "Display mode")} <select aria-label={t("وضع العرض", "Display mode")} value={mode} className="rounded border p-2" onChange={(event) => setMode(event.target.value as typeof mode)}>
          <option value="tier">{t("الفئات السعرية", "Pricing tiers")}</option><option value="sale">{t("حالات البيع", "Sale status")}</option>
          <option value="engineering">{t("الوضع الهندسي", "Engineering")}</option><option value="facilities">{t("المرافق والخدمات", "Facilities")}</option>
        </select></label>
        <button type="button" className="min-h-11 rounded-lg border border-ink/30 px-4 font-semibold" onClick={clearFilters}>{t("مسح عوامل التصفية", "Clear filters")}</button>
        {!query.unsupported && shown.length === 0 && <p className="text-sm text-ink-soft">{t("لا توجد قطع مطابقة. عدّل البحث أو امسح عوامل التصفية.", "No plots match. Adjust your search or clear the filters.")}</p>}
        {query.sort && shown.length > 0 && <ol className="flex flex-wrap gap-2">{shown.slice(0, 5).map(row => <li key={row.number}><button type="button" className="rounded border px-3 py-1" onClick={() => select(row.number)}>{t("القطعة", "Plot")} {row.number}</button></li>)}</ol>}
      </div>
    </details>
  </section>;
}
