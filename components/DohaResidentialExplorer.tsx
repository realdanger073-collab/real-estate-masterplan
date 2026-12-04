"use client";

import { SalesWhatsApp } from "./SalesWhatsApp";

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
import { DohaRoadLayout } from "./DohaRoadLayout";
import { CustomerRequestForm } from "./CustomerRequestForm";
import { InquiryForm } from "./InquiryForm";
import type { getDictionary } from "@/lib/dictionaries";
import { residentialTotals, tierColors, type DohaPlot } from "@/lib/doha-residential";

const DohaGeoPlan = dynamic(() => import("./DohaGeoPlan").then((module) => module.DohaGeoPlan), {
  ssr: false,
  loading: () => <div className="h-[55svh] rounded-xl bg-stone" aria-busy="true" />,
});

export function DohaResidentialExplorer({ locale, initialPlot = "", inventory = [], whatsapp = null, plots, inquiryLabels, origin }: { locale: "ar" | "en"; initialPlot?: string; inventory?: Parcel[]; whatsapp?: string | null; plots: DohaPlot[]; origin: string; inquiryLabels: ReturnType<typeof getDictionary>["home"]["inquiryForm"] }) {
  const ar = locale === "ar";
  const t = (a: string, b: string) => ar ? a : b;
  const [search, setSearch] = useState(initialPlot);
  const [tier, setTier] = useState("");
  const [block, setBlock] = useState("");
  const [selected, setSelected] = useState<number[]>(initialPlot ? [Number(initialPlot)] : []);
  const [inquiry, setInquiry] = useState<number | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(Boolean(initialPlot));
  const details = useRef<HTMLDialogElement>(null);
  const [mapReset,setMapReset]=useState(0); const [statusFilter,setStatusFilter]=useState("all"); const [geo,setGeo] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);
  const [mode, setMode] = useState<"tier" | "sale" | "engineering" | "facilities">("sale");
  const container = useRef<HTMLElement>(null);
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
  const salesPhone = whatsapp && /^\+?[1-9][0-9]{7,14}$/.test(whatsapp) ? whatsapp.replace("+", "") : null;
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
  const width = 1600 / zoom;
  const height = 1558 / zoom;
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
  function limitOffset(x: number, y: number, scale: number) {
    const horizontal = (1600 - 1600 / scale) / 2;
    const vertical = (1558 - 1558 / scale) / 2;
    return { x: Math.min(horizontal, Math.max(-horizontal, x)), y: Math.min(vertical, Math.max(-vertical, y)) };
  }
  function adjustZoom(factor: number) {
    const next = Math.min(8, Math.max(1, zoom * factor));
    setZoom(next);
    setOffset((old) => limitOffset(old.x, old.y, next));
  }
  function reset() { setZoom(1); setOffset({ x: 0, y: 0 }); }

  function clearFilters() {
    setSearch("");
    setTier("");
    setBlock("");
    setStatusFilter("all");
  }

  return <section aria-label={t("المخطط السكني", "Residential plan")} ref={container} className={geo?"relative space-y-2 bg-white":"space-y-4 rounded-2xl border border-stone bg-white p-4"}>
    <p className={`${geo?"hidden":""} rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-950`}>{t("حدود مرسومة من الصورة المرجعية بإحداثياتها الأصلية. العرض تجريبي وغير معتمد مساحيًا. الألوان للفئات السعرية الأولية. الطرق والمرافق مرسومة توضيحيًا.", "Boundaries traced in the reference image coordinates. This preview is not a survey. Colors indicate preliminary pricing tiers. Roads and amenities are schematic.")}</p>
    {!geo && mode === "sale" && <div className="flex flex-wrap gap-3 text-sm">{Object.entries(parcelStatuses).map(([key,value])=><span key={key} className="flex items-center gap-1"><i className="size-3 rounded" style={{ backgroundColor:key==="reserved"?"#C45C17":value.color }} />{key==="not_offered" ? t("غير مطروحة أو غير معتمدة", "Not offered or unverified") : value[locale]}</span>)}</div>}
    {mode === "facilities" && <p className="text-sm">{t("يُعرض توزيع المرافق من الصورة المرجعية. أنواع المرافق وعروض الطرق لم تُوثق رسميًا.", "Facility areas follow the reference picture. Facility types and road widths have not been officially verified.")}</p>}
    {mode === "tier" && <div className="flex flex-wrap gap-3 text-sm">{tierColors.map((color, i) => <div className="flex items-center gap-1" key={color}><span className="size-4 rounded border border-slate-600" style={{ background: color }} />{t("الفئة", "Tier")} {i+1}</div>)}</div>}
    <div className={`${geo?"hidden":"flex"} flex-wrap items-center gap-2 [&_button]:rounded-lg [&_button]:bg-[#042A46] [&_button]:px-3 [&_button]:py-2 [&_button]:text-white [&_button:disabled]:opacity-50`}>
      <button type="button" disabled={zoom >= 8} onClick={() => adjustZoom(1.5)}>{t("تكبير", "Zoom in")}</button>
      <button type="button" disabled={zoom <= 1} onClick={() => adjustZoom(1 / 1.5)}>{t("تصغير", "Zoom out")}</button>
      <button type="button" onClick={reset}>{t("إعادة ضبط", "Reset view")}</button>
      <button type="button" onClick={() => { if(document.fullscreenElement) void document.exitFullscreen(); else void container.current?.requestFullscreen?.().catch(() => {}); }}>{t("ملء الشاشة", "Full screen")}</button>
      <a href="/doha-residential-reference.webp" className="px-2 underline" target="_blank" rel="noreferrer">{t("الصورة المرجعية", "Reference image")}</a>
      
    </div>
    <div>
    <div className="flex gap-2 bg-white/95 rounded-lg shadow"><button type="button" aria-pressed={geo} className="rounded-lg border px-3 py-2" onClick={()=>setGeo(true)}>{t("الخريطة الجغرافية","Geographic map")}</button><button type="button" aria-pressed={!geo} className="rounded-lg border px-3 py-2" onClick={()=>setGeo(false)}>{t("المخطط المرسوم","Schematic plan")}</button></div>
    {demo&&<p className="bg-amber-100 px-3 py-2 text-sm font-bold text-amber-950">{t("معاينة تجريبية — حالات البيع افتراضية وغير حقيقية","Demo preview — simulated sale statuses")}</p>}<p role="status" className="px-2 text-xs text-slate-700">{shown.length} {t("قطعة مطابقة", "matching plots")}</p>{geo ? <div className="relative"><DohaGeoPlan key={mapReset} ar={ar} onSelect={select} items={plots.map(plot=>({plot,enabled:visible.has(plot.number),picked:selected.includes(plot.number),color:mode!=="tier"?parcelStatuses[statusFor(plot)].color:tierColors[plot.tier-1]}))}/><div className="flex flex-wrap justify-center gap-2 px-2 py-2"><a href="/doha-hills/concept-overview.webp" target="_blank" rel="noreferrer" className="rounded-lg bg-[#CDAF73] px-4 py-3 text-sm font-bold text-[#042A46] shadow">{t("الصور","Images")}</a><button type="button" className="rounded-lg bg-[#CDAF73] px-4 py-3 text-sm font-bold text-[#042A46] shadow" onClick={()=>{setMode("facilities");setStatusFilter("all")}}>{t("المرافق","Facilities")}</button><button type="button" className="rounded-lg bg-[#CDAF73] px-4 py-3 text-sm font-bold text-[#042A46] shadow" onClick={()=>{setMode("sale");clearFilters();setMapReset(n=>n+1)}}>{t("المخطط","Plan")}</button></div><div className="flex flex-wrap justify-center gap-2 px-2 pb-2">{["all","available","reserved","sold","not_offered"].map((key)=><button key={key} type="button" aria-pressed={statusFilter===key} className={`rounded-xl px-3 py-3 text-xs font-bold shadow ${statusFilter===key?"ring-2 ring-[#042A46] ring-offset-2":""}`} style={{backgroundColor:({all:"#042A46",available:parcelStatuses.available.color,reserved:parcelStatuses.reserved.color,sold:parcelStatuses.sold.color,not_offered:parcelStatuses.not_offered.color} as Record<string,string>)[key],color:key==="reserved"?"#042A46":"#FFFFFF"}} onClick={()=>{setMode("sale");setStatusFilter(key)}}>{key==="all"?t("الكل","All"):parcelStatuses[key as keyof typeof parcelStatuses][locale]}</button>)}</div></div> : <svg aria-label={t("حدود القطع السكنية المرجعية", "Reference residential plot boundaries")} className={`aspect-[1600/1558] h-auto max-h-[80dvh] w-full rounded-xl border bg-slate-50 ${zoom > 1 ? "cursor-grab touch-none active:cursor-grabbing" : "touch-none"}`}
      viewBox={[(1600 - width) / 2 + offset.x, (1558 - height) / 2 + offset.y, width, height].join(" ")}
      style={{ touchAction: "none" }}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        const directions: Record<string, [number, number]> = {
          ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
        };
        const direction = directions[event.key];
        if (!direction || zoom <= 1) return;
        event.preventDefault();
        setOffset((old) => limitOffset(old.x + direction[0] * width / 12, old.y + direction[1] * height / 12, zoom));
      }}
      onTouchStart={(event) => { if (event.touches.length === 2) { const [a,b] = Array.from(event.touches); pinch.current = { distance: Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY), zoom }; drag.current = null; ignoreClick.current = true; } }}
      onTouchMove={(event) => { if (event.touches.length !== 2 || !pinch.current) return; const [a,b] = Array.from(event.touches); const next = Math.min(8, Math.max(1, pinch.current.zoom * Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY) / Math.max(1,pinch.current.distance))); setZoom(next); setOffset(old => limitOffset(old.x,old.y,next)); }}
      onTouchEnd={() => { pinch.current = null; }} onTouchCancel={() => { pinch.current = null; }}
      onPointerDown={(event) => { if (event.isPrimary && event.button === 0) { ignoreClick.current = false; drag.current = { x: event.clientX, y: event.clientY, moved: false }; } }}
      onPointerMove={(event) => {
        const point = drag.current;
        if (!point || pinch.current || !event.isPrimary || zoom <= 1) return;
        const dx = event.clientX - point.x, dy = event.clientY - point.y;
        if (!point.moved && Math.hypot(dx, dy) < 5) return;
        if (!point.moved) event.currentTarget.setPointerCapture(event.pointerId);
        point.x = event.clientX; point.y = event.clientY; point.moved = true;
        const rect = event.currentTarget.getBoundingClientRect();
        const scale = Math.max(width / rect.width, height / rect.height);
        setOffset((old) => limitOffset(old.x - dx * scale, old.y - dy * scale, zoom));
      }}
      onPointerUp={() => { ignoreClick.current = ignoreClick.current || (drag.current?.moved ?? false); drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}
      onPointerLeave={() => { if (!drag.current?.moved) drag.current = null; }}>
      {referenceMode ? <image href="/doha-residential-reference.webp" width="1600" height="1558" /> : <DohaRoadLayout ar={ar} />}
      {plots.map((row) => {
        const enabled = visible.has(row.number);
        const picked = selected.includes(row.number);
        const status = statusFor(row);
        const fill = mode === "sale" ? parcelStatuses[status].color : mode === "tier" ? tierColors[row.tier - 1] : "#D4E7ED";
        const label = t("القطعة", "Plot") + " " + row.number + " · " + t("البلوك", "Block") + " " + row.block;
        return <g key={row.number} role={enabled ? "button" : undefined} tabIndex={enabled ? 0 : undefined} aria-label={enabled ? label : undefined} aria-pressed={enabled ? picked : undefined}
          onClick={enabled ? () => { if (!ignoreClick.current) select(row.number); } : undefined}
          onKeyDown={enabled ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(row.number); } } : undefined} className={enabled ? "cursor-pointer hover:[&_polygon]:stroke-[#042A46] focus:[&_polygon]:stroke-[#042A46] focus:[&_polygon]:stroke-2" : undefined}>
          <polygon points={row.ring.map((position) => position.join(",")).join(" ")} fill={fill}
            fillOpacity={picked ? .95 : enabled ? (referenceMode ? .13 : .92) : .16} stroke={picked ? "#042A46" : "#475569"} strokeOpacity={enabled ? .85 : .24}
            strokeWidth={picked ? 2.5 : 1} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {enabled && (!referenceMode || zoom < 2) && <text x={row.label[0]} y={row.label[1]} fontSize="28" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="#173B30" strokeWidth="3" strokeLinejoin="round" fill="#FFFFFF" pointerEvents="none">{row.number}</text>}
        </g>;
      })}
    </svg>}
    <p className="text-sm text-ink-soft">{t("اختر قطعة لعرض تفاصيلها. بعد التكبير، حرّك المخطط بالسحب أو بمفاتيح الأسهم. يمكنك مقارنة ثلاث قطع.", "Select a plot to view its details. After zooming in, drag or use the arrow keys to pan. You can compare up to three plots.")}</p>
    </div>
    {selection.length > 0 && (
      <button type="button" className="rounded-lg border border-[#042A46] px-4 py-2 text-sm font-semibold" onClick={() => setDetailsOpen(true)}>
        {t("عرض القطع المحددة", "View selected plots")} ({selection.length})
      </button>
    )}
    <dialog ref={details} aria-labelledby="doha-plot-details-title" onClose={() => setDetailsOpen(false)}
      className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-1.5rem)] max-w-lg overflow-auto overscroll-contain rounded-2xl border border-[#042A46]/15 bg-white text-[#042A46] shadow-xl backdrop:bg-[#031F35]/65">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b-2 border-[#F7CE1C] bg-[#042A46] px-4 py-3 text-white">
        <h2 id="doha-plot-details-title" className="text-lg font-bold">{t("تفاصيل القطع", "Plot details")}</h2>
        <button type="button" autoFocus aria-label={t("إغلاق تفاصيل القطع", "Close plot details")} onClick={() => setDetailsOpen(false)} className="grid size-11 place-items-center rounded-full border border-white/40 text-2xl hover:bg-white/15">×</button>
      </header>
      <div className="space-y-3 p-3 sm:p-4">
      <div className="grid gap-3">{selection.map((row) => <article key={row.number} className="rounded-xl border border-stone bg-[#F6F8FA] p-3">
        {detailsOpen && <PropertyView id={dohaDraftId(row.number)} />}
        <h3 className="font-bold">{t("القطعة", "Plot")} {row.number} · {t("البلوك", "Block")} {row.block}</h3>
        <p>{t("المساحة المدونة", "Recorded area")} {fmt(row.area)} {t("م²", "m²")}</p>
        <p>{fmt(row.rate)} {t("ر.س/م²", "SAR/m²")} · {t("الفئة", "Tier")} {row.tier}</p>
        <p className="font-semibold"><span className="block text-sm text-ink-soft">{t("السعر المبدئي", "Preliminary price")}</span><span className="block break-words text-2xl font-bold tabular-nums text-sea">{fmt(row.priceHalalas / 100)} {t("ر.س", "SAR")}</span></p>
        <div className="my-3 flex flex-wrap gap-2">
          <button type="button" className="rounded-lg bg-[#042A46] px-3 py-2 text-sm font-semibold text-white" onClick={() => setInquiry(row.number)}>{t("استفسر عن القطعة", "Enquire about this plot")}</button>
          {salesPhone && <SalesWhatsApp locale={locale} phone={salesPhone} message={sharePlots([row])} plotId={listing(row)?.id} label={t("واتساب", "WhatsApp")} className="rounded-lg border border-[#042A46] px-3 py-2 text-sm font-semibold text-[#042A46]" onSaved={() => record(dohaDraftId(row.number), "whatsapp")} />}
        </div>
        {inquiryPlot?.number === row.number && <details open className="mb-3 rounded-lg border bg-white p-3">
          <summary className="font-semibold">{t("نموذج الاستفسار", "Enquiry form")} · {row.number}</summary>
          <InquiryForm key={row.number} labels={inquiryLabels} locale={locale} plotId={listing(row)?.id} initialMessage={inquiryMessage(row.number)} />
        </details>}
        <a className="underline" href={"/" + locale + "/projects/doha-hills?plot=" + row.number + "#project-plan"}>{t("رابط القطعة", "Plot permalink")}</a>
        {(() => {
          const record = listing(row);
          return record ? <div className="mt-2 space-y-2">
            {record.cover_image_url && <img src={record.cover_image_url} alt={record.title ?? row.number.toString()} className="max-h-36 rounded" loading="lazy" />}
            <ParcelFacts parcel={record} locale={locale} />
            <PropertyFavorite id={record.id} ar={ar} />
            {!demo && record.status === "available" && <details>
              <summary className="cursor-pointer font-semibold">{t("رغبة شراء لهذه القطعة", "Purchase interest for this plot")}</summary>
              <CustomerRequestForm locale={locale} project="doha-hills" plotId={record.id} />
            </details>}
            <Link className="block underline" href={"/" + locale + "/properties/" + record.id}>{t("التفاصيل والقطع المشابهة", "Details and similar listings")}</Link>
            <Link className="block underline" href={"/" + locale + "/properties/" + record.id + "/sheet"}>{t("بطاقة PDF ورمز QR", "PDF fact sheet and QR")}</Link>
          </div> : <p className="text-sm">{t("حالة البيع والأبعاد النظامية غير معتمدة.", "Sale status and official dimensions are unverified.")}</p>;
        })()}
        <details><summary>{t("الحاسبة التقديرية", "Estimate calculator")}</summary><PropertyCostCalculator ar={ar} price={row.priceHalalas / 100} /></details>
        <button type="button" className="mt-2 underline" onClick={() => removePlot(row.number)}>{t("إزالة من المقارنة", "Remove from comparison")}</button>
      </article>)}</div>
      {selection.length > 1 && <p>{t("مجموع المساحات والأسعار المبدئية", "Combined area and preliminary price")} · {fmt(total.area / 100)} {t("م²", "m²")} · {fmt(total.price / 100)} {t("ر.س", "SAR")}</p>}
      <Link className="inline-block underline" href={"/" + locale + "/properties?project=doha-hills"}>{t("البحث في العقارات المنشورة", "Search published listings")}</Link>
      {salesPhone && <SalesWhatsApp locale={locale} phone={salesPhone} message={sharePlots(selection)} label={t("استفسار عبر واتساب", "Ask via WhatsApp")} className="block underline" onSaved={() => { for (const id of selected) record(dohaDraftId(id), "whatsapp"); }} />}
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
