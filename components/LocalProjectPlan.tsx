"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePlanFullscreen } from "./usePlanFullscreen";
import { usePlanViewport } from "./usePlanViewport";
import { CustomerRequestForm } from "./CustomerRequestForm";
import type { Locale } from "@/lib/i18n";
import type { LocalPlan, PlanDrawing, PlanRegion } from "@/data/local-project-plans";
type RiwaProject = "riwa-1" | "riwa-2";

const GeographicDrawing = dynamic(() => import("./GeographicDrawing").then(m => m.GeographicDrawing), {
  ssr: false, loading: () => <div className="absolute inset-0 rounded-xl bg-stone" aria-busy="true" />,
});

const styles = {
  boundary: { fill: "#fffdfa99", stroke: "#9c8346" },
  facility: { fill: "#a6c9a6", stroke: "#567f68" },
  block: { fill: "#e6dfca", stroke: "#94713c" },
  shop: { fill: "#e3e6e8", stroke: "#64748b" },
  parking: { fill: "#e8edf0", stroke: "#64748b" },
  access: { fill: "#f1e4c5", stroke: "#94713c" },
  component: { fill: "#e8edf0", stroke: "#416079" },
  plot: { fill: "#f4e8cd", stroke: "#94713c" },
} satisfies Record<PlanRegion["kind"], { fill: string; stroke: string }>;

const terminology = {
  boundary: ["الحدود", "Boundaries"],
  facility: ["المرافق", "Facilities"],
  block: ["البلوكات", "Blocks"],
  shop: ["المحلات", "Retail units"],
  parking: ["المواقف", "Parking"],
  access: ["المداخل والمخارج", "Access"],
  component: ["مكونات الموقع", "Site components"],
  plot: ["القطع", "Plots"],
} as const;

const symbols = {
  mosque: "M-6 6V-1H-4Q-4-4 0-6Q4-4 4-1H6V6ZM0 1V6",
  school: "M-6 6V0L-2-2V-5H2V-2L6 0V6ZM0 2V6",
  health: "M-5-5H5V5H-5ZM0-3V3M-3 0H3",
  shop: "M-6-4H6L7 0H-7ZM-5 0V6H5V0M-1 2V6",
  facility: "M0-7C-6-3-6 0-3 3H3C6 0 6-3 0-7ZM0 3V7",
  parking: "M-3 6V-6H1A3 3 0 0 1 1 0H-3",
  access: "M-6 0H6M2-4 6 0 2 4",
  component: "M-5 6V-3L0-6 5-3V6ZM0 1V6",
} as const;

const pageSize = 18;
const priority: Record<PlanRegion["kind"], number> = {
  boundary: 0, facility: 1, block: 2, access: 3, shop: 4, component: 5, parking: 6, plot: 0,
};

function normalizePlanSearch(value: string) {
  return value.toLowerCase().replace(/[\u064B-\u065F\u0670]/g, "").replace(/[٠-٩]/g, digit => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

function readableLabels(regions: PlanRegion[], language: 0 | 1, units: number, zoom: number, view: number[]) {
  const labels = new Map<PlanRegion, { width: number; height: number; y: number; lines: string[] }>();
  if (!units) return labels;
  const [left, top, width, height] = view;
  const area = new Intl.NumberFormat(language === 0 ? "ar" : "en", { maximumFractionDigits: 2 });
  for (const region of regions.toSorted((a, b) => priority[a.kind] - priority[b.kind])) {
    const [x, y] = region.anchor;
    const centerY = y + (region.symbol || !region.points ? 20 * units : 0);
    const reference = region.kind === "plot" ? region.label[1].match(/ - reference (\d+-\d+)$/)?.[1] : undefined;
    const lines = [region.number ?? (reference ? "R" + reference : region.label[language])];
    if (zoom >= 2.25 && region.areaM2 !== undefined) lines.push(`${area.format(region.areaM2)} ${language === 0 ? "م²" : "m²"}`);
    const dimensions = region.dimensions?.[language];
    if (zoom >= 3.375 && dimensions && dimensions.length <= 28) lines.push(dimensions);
    const labelWidth = (Math.max(...lines.map(line => line.length)) * 8 + 12) * units;
    const labelHeight = (17 + (lines.length - 1) * 14) * units;
    if (x - labelWidth / 2 < left || x + labelWidth / 2 > left + width
      || centerY - labelHeight / 2 < top || centerY + labelHeight / 2 > top + height) continue;
    if ([...labels].some(([other, size]) => Math.abs(other.anchor[0] - x) < (size.width + labelWidth) / 2
      && Math.abs(size.y - centerY) < (size.height + labelHeight) / 2)) continue;
    labels.set(region, { width: labelWidth, height: labelHeight, y: centerY, lines });
  }
  return labels;
}

export function LocalProjectPlan({ locale, plan, interestProject }: { locale: Locale; plan: LocalPlan; interestProject?: RiwaProject }) {
  const [survey, setSurvey] = useState(false);
  const drawing = survey && plan.survey ? plan.survey : plan;
  return <>
    <PlanDrawingView key={drawing.source[1] + String(survey)} locale={locale} plan={drawing} interestProject={plan.cadSource && survey ? undefined : interestProject} />
    {plan.survey && <div className="flex flex-wrap gap-2" role="group" aria-label={locale === "ar" ? "مصدر الرسم" : "Drawing source"}>
      <button type="button" aria-pressed={!survey} onClick={() => setSurvey(false)}
        className="min-h-11 rounded-lg border bg-white px-3 text-sm font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
        {plan.cadSource ? (locale === "ar" ? "مخطط الأوتوكاد" : "CAD parcel drawing") : (locale === "ar" ? "التصميم المعماري" : "Architectural drawing")}
      </button>
      <button type="button" aria-pressed={survey} onClick={() => setSurvey(true)}
        className="min-h-11 rounded-lg border bg-white px-3 text-sm font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
        {plan.cadSource ? (locale === "ar" ? "البروشور المرجعي" : "Reference brochure") : (locale === "ar" ? "موقع المحطة على الخريطة" : "Station location map")}
      </button>
    </div>}
  </>;
}

function PlanDrawingView({ locale, plan, interestProject }: { locale: Locale; plan: PlanDrawing; interestProject?: RiwaProject }) {
  const ar = locale === "ar";
  const lang = ar ? 0 : 1;
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<PlanRegion["kind"] | "all">("all");
  // Retain selection by drawing index rather than the identity of a server-provided object.
  const [activeIndex, setActiveIndex] = useState(-1);
  const active = plan.regions[activeIndex];
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [interestOpen, setInterestOpen] = useState(false);
  const [sourceVisible, setSourceVisible] = useState(false);
  const [sidewalkVisible, setSidewalkVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [page, setPage] = useState(0);
  const [browse, setBrowse] = useState(false);
  const [pixels, setPixels] = useState(0);
  const [mapUnavailable, setMapUnavailable] = useState(false);
  const [candidateMap, setCandidateMap] = useState(false);
  const geographic = useMemo(() => {
    // Local-only architectural coordinates are projected into an abstract canvas,
    // never into the real station footprint. No geographic basemap or satellite.
    const localPlacement: PlanDrawing["geographic"] = plan.localMap ? {
      imagery:"local-engineering", corners:[[0,0],[plan.view[0]*.000003,0],[plan.view[0]*.000003,-plan.view[1]*.000003],[0,-plan.view[1]*.000003]],
    } : undefined;
    const placement = candidateMap ? plan.candidateGeographic : plan.geographic ?? localPlacement;
    return !mapUnavailable && placement ? { ...plan, geographic: placement } : undefined;
  }, [mapUnavailable, plan, candidateMap]);
  const container = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const detailHeading = useId();
  const roadLabel = useId();
  const { fullscreen, toggleFullscreen, fullscreenClass } = usePlanFullscreen(container);
  const { zoom, offset, adjustZoom, reset, svgProps, ignoreClick } = usePlanViewport(...plan.view);

  const term = normalizePlanSearch(query.trim());
  const kinds = useMemo(() => Array.from(new Set(plan.regions.map(region => region.kind))), [plan.regions]);
  const matching = useMemo(() => new Set(plan.regions.filter(region => (kind === "all" || region.kind === kind)
    && [region.label[lang], region.number ?? "", ...(region.blockNumber ? ["Block " + region.blockNumber, "بلوك " + region.blockNumber] : [])].some(value => normalizePlanSearch(value).includes(term)))), [plan.regions, kind, lang, term]);
  const frameView = plan.frameView ?? plan.view;
  const inlineFrame = { aspectRatio: frameView.join("/"), maxWidth: `${76 * frameView[0] / frameView[1]}dvh` };
  const [width, height] = plan.view.map(n => n / zoom);
  const displayScale = Math.min(1.4, Math.max(1, pixels * Math.max(...plan.view) / 1050));
  const units = pixels ? displayScale / (pixels * zoom) : 0;
  const labels = useMemo(() => readableLabels(Array.from(matching), lang, units, zoom, [(plan.view[0] - width) / 2 + offset.x, (plan.view[1] - height) / 2 + offset.y, width, height]), [matching, lang, units, zoom, plan.view, width, height, offset.x, offset.y]);
  const button = "min-h-11 rounded-lg bg-ink px-3 text-sm font-semibold text-white disabled:opacity-50";

  useEffect(() => setInteractive(true), []);

  useEffect(() => {
    if (!svg.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setPixels(Math.min(entry.contentRect.width / plan.view[0], entry.contentRect.height / plan.view[1]));
    });
    observer.observe(svg.current);
    return () => observer.disconnect();
  }, [plan.view, geographic]);

  function select(region: PlanRegion) {
    setActiveIndex(plan.regions.indexOf(region));
    setInterestOpen(false);
    setDetailsOpen(true);
  }

  useEffect(() => {
    if (detailsOpen && active && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [active, detailsOpen]);

  return <section ref={container} aria-label={ar ? "المخطط التفاعلي" : "Interactive plan"}
    className={`awaed-map-workspace min-w-0 space-y-4 rounded-xl bg-white ${fullscreenClass}`}>
    {geographic ? <div className={fullscreen ? "relative h-[calc(100dvh-3rem)] w-full" : plan.localMap ? "relative h-[440px] w-full sm:h-[calc(100dvh-5rem)] sm:min-h-96" : "relative h-[calc(100dvh-5rem)] min-h-96 w-full"}>
      <GeographicDrawing
        plan={geographic} locale={locale}
        matching={plan.regions.flatMap((region, index) => matching.has(region) ? [index] : [])}
        active={activeIndex}
        onSelect={index => select(plan.regions[index])}
        onUnavailable={() => setMapUnavailable(true)}
        fullscreen={fullscreen} toggleFullscreen={() => void toggleFullscreen()} sidewalkVisible={sidewalkVisible} showBlocks={kind==="block" || Boolean(term)} />
    </div>
    : <svg {...svgProps} ref={svg} aria-label={ar ? "حدود المخطط المرجعي" : "Reference plan outlines"}
      className={`mx-auto block h-auto max-h-[76dvh] w-full rounded-xl border border-stone bg-[#F5F0E4] ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
      style={{ ...svgProps.style, ...inlineFrame }}>
      {interestProject && sourceVisible && <image href={"/project-plans/" + interestProject + ".webp"} width={plan.view[0]} height={plan.view[1]} pointerEvents="none" />}
      {plan.regions.map(region => {
        const matches = matching.has(region);
        const visible = interactive && matches;
        const style = interestProject && region.kind === "plot"
          ? { fill: region.label[1].startsWith("Commercial") ? "#D5E0EC" : "#E9E4CB", stroke: "#92784B" }
          : styles[region.kind];
        const [x, y] = region.anchor;
        const symbolKey = region.symbol ?? region.kind;
        const symbol = symbolKey in symbols ? symbols[symbolKey as keyof typeof symbols] : undefined;
        const showIcon = labels.has(region) || (region.symbol && zoom >= 1.5);
        return <g key={region.id ?? region.label[1]} role={visible ? "button" : undefined} tabIndex={visible && region.kind !== "plot" ? 0 : undefined}
          aria-label={visible ? region.label[lang] : undefined} aria-pressed={visible ? region === active : undefined} opacity={matches ? 1 : 0.25} pointerEvents={matches ? undefined : "none"}
          onClick={() => { if (visible && !ignoreClick.current) select(region); }}
          onKeyDown={event => {
            if (!visible || (event.key !== "Enter" && event.key !== " ")) return;
            event.preventDefault();
            select(region);
          }}
          className={visible ? "cursor-pointer hover:[&_polygon]:stroke-ink focus-visible:outline-2 focus-visible:outline-ink focus-visible:[&_polygon]:stroke-ink focus-visible:[&_polygon]:stroke-3" : undefined}>
          {region.points && <polygon points={region.points} stroke={region === active ? "#A17D19" : style.stroke}
            strokeWidth={region === active ? "2.5" : region.kind === "plot" ? ".8" : "1.5"} vectorEffect="non-scaling-stroke"
            strokeLinejoin="round" fill={sourceVisible ? "transparent" : style.fill} />}
          {!sourceVisible && (region.symbol || !region.points || (symbol && zoom >= 1.5)) && units > 0 && <g transform={`translate(${x} ${y}) scale(${units})`}>
            <circle r={showIcon ? 10 : 5} fill="#fffdfa" stroke={style.stroke} strokeWidth="1.5" />
            {showIcon && <path d={symbol ?? symbols.component} stroke="#042A46" fill="none" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />}
          </g>}
        </g>;
      })}
      {Boolean(plan.linework?.length) && <g fill="none" stroke="#527082" strokeOpacity=".76" aria-hidden="true" pointerEvents="none">
        {plan.linework?.map((points, index) => <polyline key={index} points={points} vectorEffect="non-scaling-stroke" strokeWidth="1" />)}
      </g>}
      {sidewalkVisible && !sourceVisible && <g data-testid="riwa-sidewalk-reference" fill="none" stroke="#197C88" strokeOpacity=".9" strokeDasharray="4 3" pointerEvents="none" aria-hidden="true">
        {plan.sidewalkReference?.map((points, index) => <polyline key={index} points={points} vectorEffect="non-scaling-stroke" strokeWidth="1.7" />)}
      </g>}
      {!sourceVisible && plan.roads?.map((road, index) => <g key={road.path} aria-hidden="true" pointerEvents="none">
        <path id={roadLabel + index} d={road.path} fill="none" stroke="#B49B62" strokeWidth={road.width} strokeLinecap="round" strokeLinejoin="round" />
        <path d={road.path} fill="none" stroke="#FFFDF7" strokeWidth={road.width * 0.77} strokeLinecap="round" strokeLinejoin="round" />
        {road.label && zoom >= 1.5 && <text fontSize={Math.max(5, 13 / zoom)} textAnchor="middle" fill="#432F17">
          <textPath href={"#" + roadLabel + index} startOffset="50%">{road.label[lang]}</textPath>
        </text>}
      </g>)}
      <g visibility={sourceVisible ? "hidden" : "visible"} pointerEvents="none" aria-hidden="true" fill="#042A46" stroke="#fffdfa" strokeWidth={2.7 * units}
        paintOrder="stroke" fontWeight="700" textAnchor="middle" dominantBaseline="central">
        {Array.from(labels, ([region, position]) => <text key={region.id ?? region.label[1]} x={region.anchor[0]} y={position.y}
          fontSize={13 * units}>
          {position.lines[0]}
          {position.lines.slice(1).map(line => <tspan key={line} x={region.anchor[0]} dy={14 * units} fontSize={10 * units}>{line}</tspan>)}
        </text>)}
      </g>
    </svg>}
    <p className="text-xs text-ink-soft">{plan.notice[lang]}</p>
    {plan.candidateGeographic && <div className="space-y-2">
      <button type="button" className="min-h-11 rounded-lg border border-stone bg-white px-4 py-2 text-sm font-semibold" aria-pressed={candidateMap && !mapUnavailable} onClick={() => { setMapUnavailable(false); setCandidateMap(v => mapUnavailable || !v); }}>{candidateMap && !mapUnavailable ? (ar ? "العودة إلى مخطط الأوتوكاد" : "Return to CAD drawing") : (ar ? "عرض الموقع الجغرافي التقديري" : "Show estimated geographic location")}</button>
      {candidateMap && !mapUnavailable && <p className="text-sm font-medium text-amber-900">{ar ? "إسقاط تجريبي WGS84 / UTM 37N؛ الموضع الجغرافي غير معتمد ولا يستخدم لتحديد الملكيات." : "Trial WGS84 / UTM 37N projection; geographic placement is unverified and must not be used to determine property boundaries."}</p>}
    </div>}
    {Boolean(plan.sidewalkReference?.length) && <div className="space-y-2">
      <button type="button" aria-pressed={sidewalkVisible} onClick={() => setSidewalkVisible(v => !v)} className="min-h-10 rounded-lg border border-stone bg-white px-3 py-2 text-xs font-semibold aria-pressed:bg-ink aria-pressed:text-white">
        {ar ? "طبقة الأرصفة المرجعية" : "Reference sidewalk layer"}
      </button>
      {sidewalkVisible && <p className="text-sm text-amber-900">{ar ? "خطوط الأرصفة من الأوتوكاد بعد المطابقة الأولية؛ ليست حدودًا أو مسارات طرق معتمدة." : "CAD sidewalk lines after preliminary alignment; not approved boundaries or road routes."}</p>}
    </div>}
    {!geographic && <fieldset disabled={!interactive} className="flex min-w-0 flex-wrap items-center gap-2">
      <button type="button" className={button} onClick={() => adjustZoom(1.5)} disabled={zoom >= 8}>{ar ? "تكبير" : "Zoom in"}</button>
      <button type="button" className={button} onClick={() => adjustZoom(1 / 1.5)} disabled={zoom <= 1}>{ar ? "تصغير" : "Zoom out"}</button>
      <button type="button" className={button} onClick={reset}>{ar ? "إعادة ضبط" : "Reset view"}</button>
      <button type="button" className={button} aria-pressed={fullscreen} onClick={() => void toggleFullscreen()}>
        {fullscreen ? (ar ? "إنهاء ملء الشاشة" : "Exit full screen") : (ar ? "ملء الشاشة" : "Full screen")}
      </button>
    </fieldset>}
    {interestProject && !plan.cadSource && <button type="button" className="rounded-lg border border-stone px-4 py-2 text-sm font-semibold" aria-pressed={sourceVisible} onClick={() => setSourceVisible(v => !v)}>
      {ar ? "\u0637\u0628\u0642\u0629 \u0627\u0644\u0645\u062e\u0637\u0637 \u0627\u0644\u0645\u0635\u0648\u0631" : "Illustrated plan layer"}
    </button>}
    <details className="rounded-lg border border-stone p-3"><summary className="cursor-pointer text-sm font-semibold">{ar ? "البحث والتصفية" : "Search and filters"}</summary><fieldset disabled={!interactive} className="mt-3 flex min-w-0 flex-wrap items-end gap-2 text-sm">
      <label className="grid min-w-0 grow gap-1 sm:max-w-xs">
        {ar ? "بحث في المخطط" : "Search the plan"}
        <input type="search" value={query} onChange={event => { setQuery(event.target.value); setPage(0); }} className="min-h-11 min-w-0 rounded-lg border border-stone bg-white px-3" />
      </label>
      <label className="grid min-w-0 gap-1">
        {ar ? "نوع العنصر" : "Feature type"}
        <select value={kind} onChange={event => { setKind(event.target.value as typeof kind); setPage(0); }} className="min-h-11 rounded-lg border border-stone bg-white px-3">
          <option value="all">{ar ? "الكل" : "All"}</option>
          {kinds.map(value => <option key={value} value={value}>{terminology[value][lang]}</option>)}
        </select>
      </label>
    </fieldset>
    {geographic && !term && kind==="all" && <button type="button" className="min-h-11 rounded-lg border border-stone px-3 text-sm font-semibold" aria-expanded={browse} onClick={()=>setBrowse(v=>!v)}>{ar?"استعراض عناصر المخطط":"Browse plan features"}</button>}
    {(!geographic || browse || Boolean(term) || kind!=="all") && <>
    <ul className="flex flex-wrap gap-2">
      {Array.from(matching).slice(page * pageSize, (page + 1) * pageSize).map(region => <li key={region.id ?? region.label[1]}><button type="button" disabled={!interactive}
        aria-pressed={region === active} onClick={() => select(region)}
        className="min-h-11 rounded-lg border border-stone px-3 text-sm font-semibold hover:border-ink aria-pressed:border-[#A17D19] aria-pressed:bg-[#FFF7D9]">{region.label[lang]}</button></li>)}
    </ul>
    {matching.size > pageSize && <nav aria-label={ar ? "صفحات العناصر" : "Feature pages"} className="flex flex-wrap items-center gap-2 text-sm">
      <button type="button" disabled={page === 0} className={button} onClick={() => setPage(page - 1)}>{ar ? "السابق" : "Previous"}</button>
      <span aria-live="polite">{page + 1} / {Math.ceil(matching.size / pageSize)}</span>
      <button type="button" disabled={(page + 1) * pageSize >= matching.size} className={button} onClick={() => setPage(page + 1)}>{ar ? "التالي" : "Next"}</button>
    </nav>}
    </>}
    {!matching.size && <p role="status">{ar ? "لا توجد نتائج مطابقة." : "No matching features."}</p>}
    </details><dialog ref={dialog} onClose={() => setDetailsOpen(false)} aria-labelledby={detailHeading}
      className="fixed inset-0 m-auto max-h-[76dvh] w-[calc(100vw-1.5rem)] max-w-[22rem] overflow-y-auto overscroll-contain rounded-2xl border border-[#DCE5EC] bg-white p-4 text-ink shadow-xl backdrop:bg-ink/35">
      {active && <>
        <header className="flex items-center justify-between gap-2 border-b border-stone pb-2"><h3 id={detailHeading} className="text-base font-bold">{active.label[lang]}</h3><button type="button" aria-label={ar ? "إغلاق" : "Close"} className="grid size-10 place-items-center rounded-lg border border-stone text-xl" onClick={() => { setDetailsOpen(false); dialog.current?.close(); }}>×</button></header>
        <dl className="my-3 grid grid-cols-2 gap-2 text-sm">
          <div><dt className="font-semibold">{ar ? "نوع العنصر" : "Feature type"}</dt><dd>{terminology[active.kind][lang]}</dd></div>
          {active.areaM2 !== undefined && <div><dt className="font-semibold">{interestProject && (active.kind === "plot" || active.kind === "block" || (plan.cadSource && active.kind === "facility")) ? (ar ? "المساحة حسب المخطط" : "Area on source plan") : (ar ? "المساحة التقديرية" : "Estimated area")}</dt>
            <dd>{new Intl.NumberFormat(locale, { maximumFractionDigits: 4 }).format(active.areaM2)} {ar ? "م²" : "m²"}</dd></div>}
        </dl><details className="mb-3 text-sm"><summary className="cursor-pointer font-semibold">{ar ? "تفاصيل إضافية" : "Additional details"}</summary><dl className="mt-2 grid gap-2">
          {active.dimensions && <div><dt className="font-semibold">{ar ? "الأبعاد" : "Dimensions"}</dt><dd>{active.dimensions[lang]}</dd></div>}
          {active.source && <div><dt className="font-semibold">{ar ? "المصدر" : "Source"}</dt><dd>{active.source[lang]}</dd></div>}
          {active.description && <div><dt className="font-semibold">{ar ? "التفاصيل" : "Details"}</dt><dd>{active.description[lang]}</dd></div>}
        </dl></details>
        {interestProject && (active.kind === "block" || active.kind === "plot") && <div className="mb-3">
          {!interestOpen ? <button type="button" className={button} onClick={() => setInterestOpen(true)}>{ar ? "\u0633\u062c\u0644 \u0631\u063a\u0628\u0629 \u0627\u0644\u0634\u0631\u0627\u0621" : "Register interest in this feature"}</button>
            : <CustomerRequestForm key={active.id ?? active.label[1]} locale={locale} project={interestProject} featureLabel={active.blockNumber && active.kind === "plot" ? active.label[lang] + " · " + (ar ? "بلوك " : "Block ") + active.blockNumber : active.label[lang]} />}
        </div>}

      </>}
    </dialog>
  </section>;
}
