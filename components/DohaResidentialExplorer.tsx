"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { residentialPlots, residentialTotals, tierColors } from "@/lib/doha-residential";

export function DohaResidentialExplorer({ locale, initialPlot = "" }: { locale: "ar" | "en"; initialPlot?: string }) {
  const ar = locale === "ar";
  const t = (a: string, b: string) => ar ? a : b;
  const [search, setSearch] = useState(initialPlot);
  const [tier, setTier] = useState("");
  const [block, setBlock] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const normalized = search.trim().replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16));
  const shown = residentialPlots.filter((row) => String(row.number).includes(normalized)
    && (!tier || row.tier === Number(tier)) && (!block || row.block === Number(block)));
  const visible = new Set(shown.map((row) => row.number));
  const selection = selected.flatMap((id) => residentialPlots.find((row) => row.number === id) ?? []);
  const total = residentialTotals(selection);
  const fmt = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
  const width = 1600 / zoom;
  const height = 1558 / zoom;
  function select(id: number) {
    setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id].slice(-3));
  }
  function adjustZoom(factor: number) { setZoom((value) => Math.min(8, Math.max(1, value * factor))); }
  function reset() { setZoom(1); setOffset({ x: 0, y: 0 }); }

  return <section aria-label={t("المخطط السكني", "Residential plan")} className="space-y-4 rounded-2xl border border-stone bg-white p-4">
    <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-950">{t("حدود مرسومة من الصورة المرجعية بإحداثياتها الأصلية. العرض تجريبي وغير معتمد مساحيًا. الألوان للفئات السعرية الأولية.", "Boundaries traced in the reference image coordinates. This preview is not a survey. Colors indicate preliminary pricing tiers.")}</p>
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="grid gap-1">{t("رقم القطعة", "Plot number")}<input className="rounded border p-2" value={search} inputMode="numeric" onChange={(event) => setSearch(event.target.value)} /></label>
      <label className="grid gap-1">{t("البلوك", "Block")}<select aria-label={t("البلك", "Block")} className="rounded border p-2" value={block} onChange={(event) => setBlock(event.target.value)}><option value="">{t("الكل", "All")}</option>{Array.from({length:8},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
      <label className="grid gap-1">{t("الفئة السعرية", "Price tier")}<select aria-label={t("الفئة السعرية", "Price tier")} className="rounded border p-2" value={tier} onChange={(event) => setTier(event.target.value)}><option value="">{t("الكل", "All")}</option>{tierColors.map((_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
    </div>
    <div className="flex flex-wrap gap-3 text-sm">{tierColors.map((color, i) => <div className="flex items-center gap-1" key={color}><span className="size-4 rounded border border-slate-600" style={{ background: color }} />{t("الفئة", "Tier")} {i+1}</div>)}</div>
    <div className="flex flex-wrap items-center gap-2 [&_button]:rounded-lg [&_button]:bg-[#042A46] [&_button]:px-3 [&_button]:py-2 [&_button]:text-white">
      <button type="button" onClick={() => adjustZoom(1.5)}>{t("تكبير", "Zoom in")}</button>
      <button type="button" onClick={() => adjustZoom(1 / 1.5)}>{t("تصغير", "Zoom out")}</button>
      <button type="button" onClick={reset}>{t("إعادة ضبط", "Reset view")}</button>
      <p role="status" className="px-2">{shown.length} {t("قطعة مطابقة", "matching plots")}</p>
    </div>
    <svg aria-label={t("حدود القطع السكنية المرجعية", "Reference residential plot boundaries")} className="h-[min(75dvh,52rem)] w-full cursor-grab touch-none rounded-xl border bg-slate-50 active:cursor-grabbing"
      viewBox={[(1600 - width) / 2 + offset.x, (1558 - height) / 2 + offset.y, width, height].join(" ")}
      onPointerDown={(event) => { if (event.isPrimary && event.button === 0) { ignoreClick.current = false; drag.current = { x: event.clientX, y: event.clientY, moved: false }; } }}
      onPointerMove={(event) => {
        const point = drag.current;
        if (!point || !event.isPrimary) return;
        const dx = event.clientX - point.x, dy = event.clientY - point.y;
        if (!point.moved && Math.hypot(dx, dy) < 5) return;
        if (!point.moved) event.currentTarget.setPointerCapture(event.pointerId);
        point.x = event.clientX; point.y = event.clientY; point.moved = true;
        const rect = event.currentTarget.getBoundingClientRect();
        const scale = Math.max(width / rect.width, height / rect.height);
        setOffset((old) => ({ x: old.x - dx * scale, y: old.y - dy * scale }));
      }}
      onPointerUp={() => { ignoreClick.current = drag.current?.moved ?? false; drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}
      onPointerLeave={() => { if (!drag.current?.moved) drag.current = null; }}>
      <image href="/doha-residential-reference.webp" width="1600" height="1558" />
      {residentialPlots.map((row) => {
        const enabled = visible.has(row.number);
        const picked = selected.includes(row.number);
        const label = t("القطعة", "Plot") + " " + row.number + " · " + t("البلوك", "Block") + " " + row.block;
        return <g key={row.number} role={enabled ? "button" : undefined} tabIndex={enabled ? 0 : undefined} aria-label={enabled ? label : undefined} aria-pressed={enabled ? picked : undefined}
          onClick={enabled ? () => { if (!ignoreClick.current) select(row.number); } : undefined}
          onKeyDown={enabled ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(row.number); } } : undefined} className="focus:[&_polygon]:stroke-[#042A46]">
          <polygon points={row.ring.map((position) => position.join(",")).join(" ")} fill={picked ? "#F7CE1C" : tierColors[row.tier - 1]}
            fillOpacity={picked ? .6 : enabled ? .38 : .07} stroke={picked ? "#042A46" : "#475569"} strokeOpacity={enabled ? .85 : .24}
            strokeWidth={picked ? 2.5 : 1} vectorEffect="non-scaling-stroke" />
          {enabled && zoom < 2 && <text x={row.label[0]} y={row.label[1]} fontSize="20" fontWeight="700" textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="white" strokeWidth="4" fill="#042A46" pointerEvents="none">{row.number}</text>}
        </g>;
      })}
    </svg>
    <p className="text-sm text-ink-soft">{t("كبّر المخطط لقراءة المساحات والأبعاد المطبوعة في الأصل. اختر حتى ثلاث قطع للمقارنة.", "Zoom to read the areas and dimensions printed on the source. Select up to three plots to compare.")}</p>
    {selection.length > 0 && <section aria-live="polite" aria-label={t("مقارنة القطع المحددة", "Selected plot comparison")} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">{selection.map((row) => <article key={row.number} className="rounded-xl border border-stone bg-[#F6F8FA] p-3">
        <h3 className="font-bold">{t("القطعة", "Plot")} {row.number} · {t("البلوك", "Block")} {row.block}</h3>
        <p>{t("المساحة المدونة", "Recorded area")} {fmt(row.area)} {t("م²", "m²")}</p>
        <p>{fmt(row.rate)} {t("ر.س/م²", "SAR/m²")} · {t("الفئة", "Tier")} {row.tier}</p>
        <p className="font-bold">{t("السعر المبدئي", "Preliminary price")} {fmt(row.priceHalalas / 100)} {t("ر.س", "SAR")}</p>
        <button type="button" className="mt-2 underline" onClick={() => select(row.number)}>{t("إزالة من المقارنة", "Remove from comparison")}</button>
      </article>)}</div>
      {selection.length > 1 && <p>{t("مجموع المساحات والأسعار المبدئية", "Combined area and preliminary price")} · {fmt(total.area / 100)} {t("م²", "m²")} · {fmt(total.price / 100)} {t("ر.س", "SAR")}</p>}
      <Link className="inline-block underline" href={"/" + locale + "/properties?project=doha-hills"}>{t("البحث في العقارات المنشورة", "Search published listings")}</Link>
    </section>}
  </section>;
}
