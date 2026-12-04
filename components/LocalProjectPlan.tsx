"use client";

import { useEffect, useRef, useState } from "react";
import { usePlanViewport } from "./usePlanViewport";
import type { Locale } from "@/lib/i18n";
import type { localProjectPlans } from "@/data/local-project-plans";

export function LocalProjectPlan({ locale, plan }: { locale: Locale; plan: (typeof localProjectPlans)[string] }) {
  const ar = locale === "ar";
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const { zoom, adjustZoom, reset, svgProps, ignoreClick } = usePlanViewport(...plan.view);
  const label = (index: number) => plan.regions[index].label[ar ? 0 : 1];
  const matching = plan.regions.map((_, index) => index).filter(index => label(index).toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(() => { if (active !== null && !dialog.current?.open) dialog.current?.showModal(); }, [active]);

  return <section className="space-y-4 rounded-2xl border border-stone bg-white p-4">
    <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-950">{ar
      ? "رسم مرجعي محلي من وثائق المشروع. الحدود تقريبية، والإحداثيات وحالة الطرح رهن الاعتماد."
      : "Local schematic traced from project documents. Outlines are approximate. Geographic coordinates and listings require verification."}</p>
    <div className="flex flex-wrap items-end gap-2 [&_button]:rounded-lg [&_button]:bg-ink [&_button]:px-3 [&_button]:py-2 [&_button]:text-white [&_button:disabled]:opacity-50">
      <button type="button" onClick={() => adjustZoom(1.5)} disabled={zoom >= 8}>{ar ? "تكبير" : "Zoom in"}</button>
      <button type="button" onClick={() => adjustZoom(1 / 1.5)} disabled={zoom <= 1}>{ar ? "تصغير" : "Zoom out"}</button>
      <button type="button" onClick={reset}>{ar ? "إعادة ضبط" : "Reset view"}</button>
      <label className="text-sm">{ar ? "بحث في المخطط" : "Search the plan"}<input type="search" value={query} onChange={event => setQuery(event.target.value)} className="ms-2 rounded-lg border border-stone p-2" /></label>
    </div>
    <svg {...svgProps} aria-label={ar ? "حدود المخطط المرجعي" : "Reference plan outlines"} className="h-auto max-h-[70dvh] w-full rounded-xl border bg-slate-50" style={{ ...svgProps.style, aspectRatio: plan.view.join("/") }}>
      {plan.regions.map((region, index) => {
        const visible = matching.includes(index);
        return <g key={region.label[1]} role={visible ? "button" : undefined} tabIndex={visible ? 0 : undefined} aria-label={visible ? label(index) : undefined}
          opacity={visible ? 1 : 0.3} onClick={() => { if (visible && !ignoreClick.current) setActive(index); }}
          onKeyDown={event => { if (visible && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); setActive(index); } }}
          className={visible ? "cursor-pointer hover:[&_polygon]:stroke-[#042A46] focus:[&_polygon]:stroke-[#042A46]" : undefined}>
          <polygon points={region.points} stroke={region.kind === "boundary" ? "#A68B48" : "#658C9D"} strokeWidth="2" vectorEffect="non-scaling-stroke"
            strokeLinejoin="round" fill={region.kind === "facility" ? "#A6C9A6" : region.kind === "shop" ? "#D6E9EF" : "#F3E8CC"} />
          {(region.kind !== "facility" || zoom > 1) && <text x={region.anchor[0]} y={region.anchor[1]} textAnchor="middle" dominantBaseline="central"
            fontSize={Math.max(7, 15 / zoom)} fontWeight="700" fill="#000" pointerEvents="none">{label(index)}</text>}
        </g>;
      })}
    </svg>
    <ul className="flex flex-wrap gap-2">
      {matching.map(index => <li key={index}><button type="button" onClick={() => setActive(index)} className="rounded-lg border px-3 py-2 text-sm">{label(index)}</button></li>)}
    </ul>
    {!matching.length && <p role="status">{ar ? "لا توجد نتائج مطابقة." : "No matching features."}</p>}
    <dialog ref={dialog} onClose={() => setActive(null)} aria-labelledby="local-plan-detail" className="m-auto w-[min(90vw,34rem)] rounded-xl bg-white p-6 text-ink backdrop:bg-ink/60">
      {active !== null && <>
        <h3 id="local-plan-detail" className="text-xl font-bold">{label(active)}</h3>
        <p className="my-4">{ar ? "عنصر وارد في الرسم المرجعي للمشروع." : "Feature shown on the project reference drawing."}</p>
        <button type="button" className="rounded-lg bg-ink px-4 py-2 text-white" onClick={() => dialog.current?.close()}>{ar ? "إغلاق" : "Close"}</button>
      </>}
    </dialog>
  </section>;
}
