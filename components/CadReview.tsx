"use client";

import { useMemo, useRef, useState } from "react";
import { readCadReview, type CadParcel } from "@/lib/cad-review";

export function CadReview() {
  const [parcels, setParcels] = useState<CadParcel[]>([]);
  const [plot, setPlot] = useState("");
  const [block, setBlock] = useState("");
  const [selected, setSelected] = useState<CadParcel | null>(null);
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const container = useRef<HTMLDivElement>(null);
  const fileSequence = useRef(0);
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

  return <details className="rounded-xl border border-stone bg-white p-4">
    <summary className="cursor-pointer font-semibold">المخطط التجريبي المحلي</summary>
    <p className="my-3 rounded-lg bg-amber-50 p-3 text-amber-950">مخطط تجريبي غير معتمد مساحيًا. يُعرض بإحداثيات الرسم الأصلية دون أسعار أو حالات بيع. يبقى الملف داخل المتصفح.</p>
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
    }} /></label>
    {error && <p role="alert" className="mt-2 text-red-800">{error}</p>}
    {!!parcels.length && <div className="mt-4 bg-white p-2" ref={container}>
      <div className="flex flex-wrap gap-3">
        <label>رقم القطعة <input className="w-24 rounded border px-2" value={plot} onChange={(event) => { setPlot(event.target.value); setSelected(null); }} /></label>
        <label>البلك <input className="w-24 rounded border px-2" value={block} onChange={(event) => { setBlock(event.target.value); setSelected(null); }} /></label>
        <button type="button" onClick={() => setZoom(Math.min(zoom * 1.5, 30))}>تكبير</button>
        <button type="button" onClick={() => setZoom(Math.max(zoom / 1.5, 1))}>تصغير</button>
        <button type="button" onClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }); }}>إعادة ضبط</button>
        <button type="button" onClick={() => { (document.fullscreenElement ? document.exitFullscreen() : container.current?.requestFullscreen())?.catch(() => setError("ملء الشاشة غير متاح على هذا الجهاز.")); }}>ملء الشاشة</button>
        <div dir="ltr" className="flex gap-2">
          <button type="button" aria-label="تحريك الخريطة يسارًا" onClick={() => pan(-.2, 0)}>←</button>
          <button type="button" aria-label="تحريك الخريطة يمينًا" onClick={() => pan(.2, 0)}>→</button>
          <button type="button" aria-label="تحريك الخريطة أعلى" onClick={() => pan(0, -.2)}>↑</button>
          <button type="button" aria-label="تحريك الخريطة أسفل" onClick={() => pan(0, .2)}>↓</button>
        </div>
      </div>
      <p role="status">{shown.length} قطعة مطابقة</p>
      <svg aria-label="حدود القطع التجريبية" className="h-[min(65vh,40rem)] w-full rounded border bg-slate-50" viewBox={`${x} ${y} ${width} ${height}`}>
        {shown.map((row) => <g key={row.id} role="button" tabIndex={0} aria-label={`القطعة ${row.plot} بلك ${row.block}`} onClick={() => setSelected(row)}
          onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelected(row); } }}>
          <polygon points={row.ring.map(([east, north]) => `${east},${-north}`).join(" ")} fill={selected?.id === row.id ? "#F7CE1C" : "#dce6ed"} stroke="#042A46" strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
          <text x={row.label[0]} y={-row.label[1]} textAnchor="middle" dominantBaseline="central" fill="#042A46" fontSize={Math.min(12, width / 160)} pointerEvents="none">{row.plot}</text>
        </g>)}
      </svg>
      {selected && <p className="mt-2 font-semibold">القطعة {selected.plot} · البلك {selected.block}{selected.area && ` · المساحة المدونة ${selected.area}`}</p>}
    </div>}
  </details>;
}
