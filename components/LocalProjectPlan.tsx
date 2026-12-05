"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePlanFullscreen } from "./usePlanFullscreen";
import { usePlanViewport } from "./usePlanViewport";
import type { Locale } from "@/lib/i18n";
import type { LocalPlan, PlanRegion } from "@/data/local-project-plans";

const styles = {
  boundary: { fill: "#fffdfa99", stroke: "#9c8346" },
  facility: { fill: "#a6c9a6", stroke: "#567f68" },
  block: { fill: "#e6dfca", stroke: "#94713c" },
  shop: { fill: "#e3e6e8", stroke: "#64748b" },
  parking: { fill: "#e8edf0", stroke: "#64748b" },
  access: { fill: "#f1e4c5", stroke: "#94713c" },
  component: { fill: "#e8edf0", stroke: "#416079" },
} satisfies Record<PlanRegion["kind"], { fill: string; stroke: string }>;

const terminology = {
  boundary: ["الحدود", "Boundaries"],
  facility: ["المرافق", "Facilities"],
  block: ["البلوكات", "Blocks"],
  shop: ["المحلات", "Retail units"],
  parking: ["المواقف", "Parking"],
  access: ["المداخل والمخارج", "Access"],
  component: ["مكونات الموقع", "Site components"],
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

export function LocalProjectPlan({ locale, plan }: { locale: Locale; plan: LocalPlan }) {
  const ar = locale === "ar";
  const lang = ar ? 0 : 1;
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<PlanRegion["kind"] | "all">("all");
  const [active, setActive] = useState<PlanRegion>();
  const [showSource, setShowSource] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const container = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const detailHeading = useId();
  const roadLabel = useId();
  const { fullscreen, toggleFullscreen, fullscreenClass } = usePlanFullscreen(container);
  const { zoom, adjustZoom, reset, svgProps, ignoreClick } = usePlanViewport(...plan.view);

  const normalize = (value: string) => value.toLowerCase().replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
  const term = normalize(query.trim());
  const kinds = Array.from(new Set(plan.regions.map(region => region.kind)));
  const matching = new Set(plan.regions.filter(region => (kind === "all" || region.kind === kind)
    && [region.label[lang], region.number ?? ""].some(value => normalize(value).includes(term))));
  const button = "min-h-11 rounded-lg bg-ink px-3 text-sm font-semibold text-white disabled:opacity-50";

  useEffect(() => setInteractive(true), []);

  useEffect(() => {
    if (active && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [active]);

  return <section ref={container} aria-label={ar ? "المخطط التفاعلي المرجعي" : "Interactive reference plan"}
    className={`awaed-map-workspace min-w-0 space-y-4 rounded-2xl border border-stone bg-white p-3 sm:p-4 ${fullscreenClass}`}>
    <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-950">{plan.notice[lang]}</p>
    <fieldset disabled={!interactive} className="flex min-w-0 flex-wrap items-center gap-2">
      <button type="button" className={button} onClick={() => adjustZoom(1.5)} disabled={zoom >= 8}>{ar ? "تكبير" : "Zoom in"}</button>
      <button type="button" className={button} onClick={() => adjustZoom(1 / 1.5)} disabled={zoom <= 1}>{ar ? "تصغير" : "Zoom out"}</button>
      <button type="button" className={button} onClick={reset}>{ar ? "إعادة ضبط" : "Reset view"}</button>
      <button type="button" className={button} aria-pressed={fullscreen} onClick={() => void toggleFullscreen()}>
        {fullscreen ? (ar ? "إنهاء ملء الشاشة" : "Exit full screen") : (ar ? "ملء الشاشة" : "Full screen")}
      </button>
      {plan.referenceImage && <button type="button" className={button} aria-pressed={showSource} onClick={() => { setShowSource(value => !value); reset(); }}>
        {showSource ? (ar ? "الرسم التفاعلي" : "Interactive drawing") : (ar ? "اللوحة الأصلية" : "Source sheet")}
      </button>}
    </fieldset>
    <fieldset disabled={!interactive} className={showSource ? "hidden" : "flex min-w-0 flex-wrap items-end gap-2 text-sm"}>
      <label className="grid min-w-0 grow gap-1 sm:max-w-xs">
        {ar ? "بحث في المخطط" : "Search the plan"}
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} className="min-h-11 min-w-0 rounded-lg border border-stone bg-white px-3" />
      </label>
      <label className="grid min-w-0 gap-1">
        {ar ? "نوع العنصر" : "Feature type"}
        <select value={kind} onChange={event => setKind(event.target.value as typeof kind)} className="min-h-11 rounded-lg border border-stone bg-white px-3">
          <option value="all">{ar ? "الكل" : "All"}</option>
          {kinds.map(value => <option key={value} value={value}>{terminology[value][lang]}</option>)}
        </select>
      </label>
    </fieldset>
    <svg {...svgProps} aria-label={ar ? "حدود المخطط المرجعي" : "Reference plan outlines"}
      className={`mx-auto block h-auto max-h-[76dvh] w-full rounded-xl border border-stone bg-[#F5F0E4] ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
      style={{ ...svgProps.style, aspectRatio: plan.view.join("/") }}>
      {showSource && plan.referenceImage ? <image href={plan.referenceImage} width={plan.view[0]} height={plan.view[1]} /> : <>
      {plan.regions.map(region => {
        const matches = matching.has(region);
        const visible = interactive && matches;
        const style = styles[region.kind];
        const [x, y] = region.anchor;
        const symbolKey = region.symbol ?? region.kind;
        const symbol = symbolKey in symbols ? symbols[symbolKey as keyof typeof symbols] : undefined;
        const label = region.number ?? region.label[lang];
        return <g key={region.label[1]} role={visible ? "button" : undefined} tabIndex={visible ? 0 : undefined}
          aria-label={visible ? region.label[lang] : undefined} opacity={matches ? 1 : 0.5}
          onClick={() => { if (visible && !ignoreClick.current) setActive(region); }}
          onKeyDown={event => {
            if (!visible || (event.key !== "Enter" && event.key !== " ")) return;
            event.preventDefault();
            setActive(region);
          }}
          className={visible ? "cursor-pointer hover:[&_polygon]:stroke-ink focus-visible:[&_polygon]:stroke-ink focus-visible:[&_polygon]:stroke-3" : undefined}>
          <polygon points={region.points} stroke={style.stroke} strokeWidth="1.5" vectorEffect="non-scaling-stroke"
            strokeLinejoin="round" fill={style.fill} />
          {symbol && <g transform={`translate(${x} ${y}) scale(${1 / Math.sqrt(zoom)})`} pointerEvents="none">
            <circle r="10" fill="#fffdfa" stroke={style.stroke} strokeWidth="1.5" />
            <path d={symbol} stroke="#042A46" fill="none" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
          </g>}
          {(!symbol || region.number || zoom >= 1.5) && <text x={x} y={symbol ? y + 17 / Math.sqrt(zoom) : y}
            textAnchor="middle" dominantBaseline="central" fontSize={Math.max(5, 15 / zoom)}
            fontWeight="700" fill="#000" stroke="#fffdfa" strokeWidth={1.8 / zoom} paintOrder="stroke" pointerEvents="none">{label}</text>}
        </g>;
      })}
      {plan.roads?.map((road, index) => <g key={road.path} aria-hidden="true" pointerEvents="none">
        <path id={roadLabel + index} d={road.path} fill="none" stroke="#B49B62" strokeWidth={road.width} strokeLinecap="round" strokeLinejoin="round" />
        <path d={road.path} fill="none" stroke="#FFFDF7" strokeWidth={road.width * 0.77} strokeLinecap="round" strokeLinejoin="round" />
        {road.label && zoom >= 1.5 && <text fontSize={Math.max(5, 13 / zoom)} textAnchor="middle" fill="#432F17">
          <textPath href={"#" + roadLabel + index} startOffset="50%">{road.label[lang]}</textPath>
        </text>}
      </g>)}
      </>}
    </svg>
    <ul className={showSource ? "hidden" : "flex flex-wrap gap-2"}>
      {Array.from(matching, region => <li key={region.label[1]}><button type="button" disabled={!interactive} onClick={() => setActive(region)}
        className="min-h-11 rounded-lg border border-stone px-3 text-sm font-semibold hover:border-ink">{region.label[lang]}</button></li>)}
    </ul>
    {!showSource && !matching.size && <p role="status">{ar ? "لا توجد نتائج مطابقة." : "No matching features."}</p>}
    <dialog ref={dialog} onClose={() => setActive(undefined)} aria-labelledby={detailHeading}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[min(90vw,34rem)] overflow-y-auto rounded-xl bg-white p-6 text-ink backdrop:bg-ink/60">
      {active && <>
        <h3 id={detailHeading} className="text-xl font-bold">{active.label[lang]}</h3>
        <dl className="my-4 grid gap-2 text-sm">
          <div><dt className="font-semibold">{ar ? "نوع العنصر" : "Feature type"}</dt><dd>{terminology[active.kind][lang]}</dd></div>
          <div><dt className="font-semibold">{ar ? "المرجع" : "Source"}</dt><dd>{active.source?.[lang] ?? plan.source[lang]}</dd></div>
          {active.areaM2 !== undefined && <div><dt className="font-semibold">{ar ? "مساحة الرسم المرجعي" : "Reference area"}</dt>
            <dd>{new Intl.NumberFormat(locale, { maximumFractionDigits: 4 }).format(active.areaM2)} {ar ? "م²" : "m²"}</dd></div>}
          {active.description && <div><dt className="font-semibold">{ar ? "التفاصيل" : "Details"}</dt><dd>{active.description[lang]}</dd></div>}
        </dl>
        <button type="button" className={button} onClick={() => dialog.current?.close()}>{ar ? "إغلاق" : "Close"}</button>
      </>}
    </dialog>
  </section>;
}
