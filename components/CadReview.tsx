"use client";

import Link from "next/link";
import { ParcelFacts } from "./ParcelFacts";
import PropertyFavorite from "./PropertyFavorite";
import PropertyCostCalculator from "./PropertyCostCalculator";
import type { Parcel } from "@/lib/parcel-plan";
import { useMemo, useRef, useState } from "react";
import { readCadReview, type CadParcel } from "@/lib/cad-review";

export function CadReview({ locale = "ar", datasets, listings = [] }: { locale?: "ar" | "en"; datasets?: { code: string; parcels: CadParcel[] }[]; listings?: Parcel[] } = {}) {
  const ar = locale === "ar";
  const t = (arabic: string, english: string) => ar ? arabic : english;
  const [parcels, setParcels] = useState<CadParcel[]>(datasets?.[0]?.parcels ?? []);
  const [plot, setPlot] = useState("");
  const [block, setBlock] = useState("");
  const [selected, setSelected] = useState<CadParcel | null>(null);
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const container = useRef<HTMLDivElement>(null);
  const fileSequence = useRef(0);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const bounds = useMemo(() => {
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const row of parcels) for (const [x, y] of row.ring) {
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, -y); bottom = Math.max(bottom, -y);
    }
    const width = Math.max(right - left, 1), height = Math.max(bottom - top, 1);
    return { x: left - width * .02, y: top - height * .02, width: width * 1.04, height: height * 1.04 };
  }, [parcels]);
  const shown = parcels.filter((row) => row.plot.includes(plot.trim()) && row.block.includes(block.trim()));
  const width = bounds.width / zoom, height = bounds.height / zoom;
  const x = bounds.x + (bounds.width - width) / 2 + offset.x;
  const y = bounds.y + (bounds.height - height) / 2 + offset.y;
  function pan(xPart: number, yPart: number) {
    setOffset((previous) => ({ x: previous.x + width * xPart, y: previous.y + height * yPart }));
  }

  function reset() { setSelected(null); setError(""); setZoom(1); setOffset({ x: 0, y: 0 }); setPlot(""); setBlock(""); }
  const records = selected ? listings.filter((row) => row.block_number === selected.block && row.plot_number === selected.plot) : [];
  const listing = records.length === 1 ? records[0] : null;

  return <details open={datasets ? true : undefined} className={datasets ? "overflow-hidden rounded-2xl border border-[#DCE4E9] bg-white p-2 sm:p-4" : "rounded-xl border border-stone bg-white p-4"}>
    <summary className="cursor-pointer font-semibold">{datasets ? t("عرض المخطط الهندسي", "Engineering drawing") : "المخطط التجريبي المحلي"}</summary>
    <p className="my-3 rounded-lg bg-amber-50 p-3 text-amber-950">{datasets ? t("مخطط تجريبي غير معتمد مساحيًا، بإحداثيات الرسم الأصلية. تفاصيل البيع تظهر فقط عند مطابقة سجل منشور بالمشروع والبلوك والقطعة.", "Survey-unverified preview in original drawing coordinates. Sale details require a matching published project, block and plot record.") : "مخطط تجريبي غير معتمد مساحيًا. يُعرض بإحداثيات الرسم الأصلية دون أسعار أو حالات بيع. يبقى الملف داخل المتصفح."}</p>
    {datasets ? (datasets.length > 1 ? <label className="block">{t("ملف الرسم", "Drawing")} <select aria-label={t("ملف الرسم", "Drawing")} className="rounded border px-2 py-1" onChange={(event) => { reset(); setParcels(datasets[Number(event.target.value)]?.parcels ?? []); }}>
      {datasets.map(({ code }, index) => <option key={code} value={index}>CAD {code}</option>)}
    </select></label> : null) : (
    <label className="block">ملف نتائج التدقيق <input type="file" accept=".json,application/json" onChange={async (event) => {
      const file = event.target.files?.[0];
      const sequence = ++fileSequence.current;
      setParcels([]); setSelected(null); setError(""); setZoom(1); setOffset({ x: 0, y: 0 }); setPlot(""); setBlock("");
      if (!file) return;
      try {
        if (file.size > 2_000_000) throw new Error();
        const result = readCadReview(await file.text());
        if (!result.length) throw new Error();
        if (sequence === fileSequence.current) setParcels(result);
      } catch {
        if (sequence === fileSequence.current) setError("تعذر قراءة ملف التدقيق أو لا يتضمن قطعًا مطابقة.");
      }
    }} /></label>)}
    {error && <p role="alert" className="mt-2 text-red-800">{error}</p>}
    {!!parcels.length && <div className="mt-3 bg-white" ref={container}>
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#042A46] p-3 text-white [&_button]:rounded-lg [&_button]:bg-[#F7CE1C] [&_button]:px-3 [&_button]:py-2 [&_button]:text-[#042A46] [&_input]:bg-white [&_input]:text-[#042A46]">
        <label>{t("رقم القطعة", "Plot number")} <input className="w-24 rounded border px-2" value={plot} onChange={(event) => { setPlot(event.target.value); setSelected(null); }} /></label>
        <label>{t("البلوك", "Block")} <input className="w-24 rounded border px-2" value={block} onChange={(event) => { setBlock(event.target.value); setSelected(null); }} /></label>
        <button type="button" onClick={() => setZoom(Math.min(zoom * 1.5, 30))}>{t("تكبير", "Zoom in")}</button>
        <button type="button" onClick={() => setZoom(Math.max(zoom / 1.5, 1))}>{t("تصغير", "Zoom out")}</button>
        <button type="button" onClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }); }}>{t("إعادة ضبط", "Reset view")}</button>
        <button type="button" onClick={() => { (document.fullscreenElement ? document.exitFullscreen() : container.current?.requestFullscreen())?.catch(() => setError("ملء الشاشة غير متاح على هذا الجهاز.")); }}>{t("ملء الشاشة", "Full screen")}</button>
        <div dir="ltr" className="flex gap-2">
          <button type="button" aria-label="تحريك الخريطة يسارًا" onClick={() => pan(-.2, 0)}>←</button>
          <button type="button" aria-label="تحريك الخريطة يمينًا" onClick={() => pan(.2, 0)}>→</button>
          <button type="button" aria-label="تحريك الخريطة أعلى" onClick={() => pan(0, -.2)}>↑</button>
          <button type="button" aria-label="تحريك الخريطة أسفل" onClick={() => pan(0, .2)}>↓</button>
        </div>
      </div>
      <p role="status">{shown.length} {t("قطعة مطابقة", "matching plots")}</p>
      <svg aria-label="حدود القطع التجريبية" className="h-[min(72dvh,48rem)] w-full cursor-grab touch-none rounded-xl border border-[#DCE4E9] bg-[#F2EFE5] active:cursor-grabbing" onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        ignoreClick.current = false;
        drag.current = { x: event.clientX, y: event.clientY, moved: false };
      }} onPointerMove={(event) => {
        const point = drag.current;
        if (!point || !event.isPrimary) return;
        const dx = event.clientX - point.x;
        const dy = event.clientY - point.y;
        if (!point.moved && Math.hypot(dx, dy) < 5) return;
        if (!point.moved) event.currentTarget.setPointerCapture(event.pointerId);
        point.x = event.clientX; point.y = event.clientY; point.moved = true;
        const screen = event.currentTarget.getBoundingClientRect();
        const scale = Math.max(width / screen.width, height / screen.height);
        setOffset((previous) => ({ x: previous.x - dx * scale, y: previous.y - dy * scale }));
      }} onPointerUp={() => { ignoreClick.current = drag.current?.moved ?? false; drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        onPointerLeave={() => { if (!drag.current?.moved) drag.current = null; }} viewBox={`${x} ${y} ${width} ${height}`}>
        {shown.map((row) => <g key={row.id} role="button" tabIndex={0} aria-label={`القطعة ${row.plot} بلك ${row.block}`} onClick={() => { if (!ignoreClick.current) setSelected(row); }}
          onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelected(row); } }}>
          <polygon points={row.ring.map(([east, north]) => `${east},${-north}`).join(" ")} fill={selected?.id === row.id ? "#F7CE1C" : (() => { const matches = listings.filter((item) => item.block_number === row.block && item.plot_number === row.plot); if (matches.length !== 1) return "#E4E1D7"; return ({ available: "#86C99B", reserved: "#F5B54D", sold: "#E87575" } as Record<string, string>)[matches[0].status] ?? "#E4E1D7"; })()} stroke="#92712E" strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
          <text x={row.label[0]} y={-row.label[1]} textAnchor="middle" dominantBaseline="central" fill="#042A46" fontSize={Math.min(16, width / 115)} pointerEvents="none">{row.plot}</text>
        </g>)}
      </svg>
      {selected && <aside className="mt-4 rounded-xl border border-[#DCE4E9] bg-white p-4 shadow-lg" aria-live="polite">
        <p className="font-bold">{t("القطعة", "Plot")} {selected.plot} · {t("البلوك", "Block")} {selected.block}{selected.area && " · " + t("المساحة المدونة", "Area as recorded") + " " + selected.area}</p>
        {listing ? <div className="mt-4 space-y-3">
          {listing.cover_image_url && <img className="max-h-64 rounded-lg object-contain" src={listing.cover_image_url} alt={listing.title ?? listing.plot_number} loading="lazy" />}
          <ParcelFacts parcel={listing} locale={locale} />
          <PropertyFavorite id={listing.id} ar={ar} />
          <div className="flex flex-wrap gap-4">
            <Link className="underline" href={"/" + locale + "/properties/" + listing.id}>{t("تفاصيل القطعة", "Listing details")}</Link>
            <Link className="underline" href={"/" + locale + "/favorites"}>{t("المفضلة والمقارنة", "Favorites and comparison")}</Link>
            <Link className="underline" href={"/" + locale + "/properties/" + listing.id + "/sheet"}>{t("بطاقة PDF", "PDF fact sheet")}</Link>
          </div>
          {listing.price !== null && listing.price > 0 && <PropertyCostCalculator ar={ar} price={listing.price} />}
        </div> : datasets && <p className="mt-2 text-sm text-ink-soft">{t("لا يوجد سجل منشور مطابق لعرض سعر أو صور أو حالة بيع.", "No matching published listing supplies a price, photos or sale status.")}</p>}
      </aside>}
    </div>}
  </details>;
}
