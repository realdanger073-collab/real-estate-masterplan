"use client";

import { SalesWhatsApp } from "./SalesWhatsApp";
import pricing from "@/docs/data/doha-hills-preliminary-pricing.json";
import reference from "@/data/doha-municipal-reference.json";
import { parcelStatuses, type Parcel } from "@/lib/parcel-plan";
import type { CadParcel } from "@/lib/cad-review";
import { useEffect, useRef, useState } from "react";

type MapInstance = { remove(): void; fitBounds(bounds: [[number,number],[number,number]], options: {padding:number; duration:number; maxZoom:number}): void; setFilter(layer:string, filter:unknown): void; queryRenderedFeatures(point: unknown, options: {layers:string[]}): {properties?: {id?: number}}[]; addSource(id: string, source: unknown): void; addLayer(layer: unknown): void; addControl(control: unknown): void; on(event: string, callback: () => void): void; on(event: string, layer: string, callback: (event: {point:unknown}) => void): void };
type MapLibrary = { Marker: new (options: {element: HTMLElement}) => {setLngLat(position: [number,number]): {addTo(map: MapInstance): unknown}}; Map: new (options: { container: HTMLElement; style: string; center: [number, number]; zoom: number }) => MapInstance; NavigationControl: new () => unknown };
let loading: Promise<MapLibrary> | undefined;
function loadLibrary() {
  if (!loading) loading = new Promise<MapLibrary>((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "https://unpkg.com/maplibre-gl@5.6.0/dist/maplibre-gl.css";
    document.head.appendChild(css);
    const script = document.createElement("script");
    script.src = "https://unpkg.com/maplibre-gl@5.6.0/dist/maplibre-gl.js";
    script.onload = () => {
      const library = (window as Window & { maplibregl?: MapLibrary }).maplibregl;
      if (library) resolve(library); else reject(new Error("Map library unavailable"));
    };
    script.onerror = () => reject(new Error("Map library unavailable"));
    document.head.appendChild(script);
  }).catch((error) => { loading = undefined; throw error; });
  return loading;
}
export function PreviewRoadMap({ locale, parcels, inventory = [], whatsapp = null, referenceOnly = false, rates = {brokerage:null,vat:null,transfer:null} }: { locale: "ar" | "en"; parcels: CadParcel[]; inventory?: Parcel[]; whatsapp?: string | null; referenceOnly?: boolean; rates?: {brokerage:number|null;vat:number|null;transfer:number|null} }) {
  const ar = locale === "ar";
  const [active, setActive] = useState(true);
  const [selected, setSelected] = useState<CadParcel[]>([]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const matched = (p: CadParcel) => {
    if (referenceOnly) return;
    const candidates = inventory.filter(r => r.plot_number === p.plot);
    return p.block && candidates.length === 1 && candidates[0].block_number === p.block && candidates[0].geometry ? candidates[0] : undefined;
  };
  const records = referenceOnly ? [] : selected.map(p => {
    const r = matched(p);
    return r ? {area_m2:r.area_m2, estimated_price_sar:r.price, price_per_m2_sar:r.price !== null && r.area_m2 > 0 ? r.price/r.area_m2 : null} : pricing.plots.find(r => String(r.plot_number) === p.plot);
  });
  const confirmed = selected.map(matched);
  const phone = whatsapp?.replace(/[^0-9]/g,"") ?? "";
  const contact = !referenceOnly && /^[1-9][0-9]{7,14}$/.test(phone) ? "https://wa.me/"+phone+"?text="+encodeURIComponent((ar?"استفسار عن قطع الدوحة هيلز: ":"Doha Hills plot inquiry: ")+selected.map(p=>p.plot).join(", ")) : null;
  const area = records.every(r => r?.area_m2 != null) ? records.reduce((s,r)=>s+(r?.area_m2 ?? 0),0) : null;
  const total = records.every(r => r?.estimated_price_sar != null) ? records.reduce((s,r)=>s+(r?.estimated_price_sar ?? 0),0) : null;
  const round = (n:number) => Math.round(n*100)/100;
  const baseFee = total !== null && rates.brokerage !== null ? round(total*rates.brokerage/100) : null;
  const fee = baseFee !== null && rates.vat !== null ? round(baseFee+round(baseFee*rates.vat/100)) : baseFee === 0 ? 0 : null;
  const tax = total !== null && rates.transfer !== null ? round(total*rates.transfer/100) : null;
  const grand = total !== null && fee !== null && tax !== null ? round(total+fee+tax) : null;
  const fmt = (n:number|null) => n === null ? (ar ? "غير مكتمل" : "Incomplete") : n.toLocaleString(locale,{maximumFractionDigits:2});
  const highlight = useRef<((ids:number[])=>void)|null>(null);
  const reset = useRef<(() => void) | null>(null);
  const [search, setSearch] = useState("");
  const choose = useRef<((id:number)=>void) | null>(null);
  const [failed, setFailed] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active) return;
    let disposed = false;
    let map: MapInstance | undefined;
    loadLibrary().then((lib) => {
      if (disposed || !host.current) return;
      map = new lib.Map({ container: host.current, style: "https://tiles.openfreemap.org/styles/liberty", center: [39.13666666666667, 21.83655555555556], zoom: 15 });
      map.addControl(new lib.NavigationControl());
      map.on("load", () => {
        if (disposed || !map) return;
        map.addSource("official-reference", {type:"geojson",data:{type:"FeatureCollection",features:reference.controlPoints.map(p=>({type:"Feature",properties:{label:"P"+p.id},geometry:{type:"Point",coordinates:[p.lng,p.lat]}}))}});
        map.addLayer({id:"reference-points",type:"circle",source:"official-reference",paint:{"circle-radius":8,"circle-color":"#F7CE1C","circle-stroke-color":"#042A46","circle-stroke-width":2}});
        map.addLayer({id:"reference-labels",type:"symbol",source:"official-reference",layout:{"text-field":["get","label"],"text-offset":[0,1.5],"text-size":14},paint:{"text-color":"#042A46","text-halo-color":"#fff","text-halo-width":2}});
        if (!parcels.length) {
          reset.current = () => map?.fitBounds([[39.1342778,21.8336111],[39.1376944,21.8377222]],{padding:65,duration:0,maxZoom:17});
          reset.current();
        }
      });
      const points = parcels.flatMap(p => p.ring);
      if (points.length) {
        const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
        const project = ([x,y]: [number,number]) => [x,y];
        const features = parcels.map(p => ({ type: "Feature", properties: { id: p.id, plot: p.plot, block: p.block, color: referenceOnly ? "#247A83" : ["#CDAF73","#B2C58F","#8BB695","#347359"][(pricing.plots.find(r=>String(r.plot_number)===p.plot)?.pricing_tier ?? 0)-1] ?? "#D4D4D4" }, geometry: { type: "Polygon", coordinates: [p.ring.map(project)] } }));
        
        map.on("load", () => {
          if (disposed || !map) return;
          map.addSource("preview-parcels", { type: "geojson", data: { type: "FeatureCollection", features } });
          map.addLayer({ id: "preview-fill", type: "fill", source: "preview-parcels", paint: { "fill-color": ["get","color"], "fill-opacity": 0.43 } });
          map.addLayer({ id: "preview-outline", type: "line", source: "preview-parcels", paint: { "line-color": "#FFFFFF", "line-width": 1.5 } });
          map.addLayer({ id: "preview-selected", type: "fill", source: "preview-parcels", filter: ["==", ["get","id"], -1], paint: { "fill-color": "#F7CE1C", "fill-opacity": 0.9 } });
          const bounds: [[number,number],[number,number]] = [project([Math.min(...xs),Math.min(...ys)]) as [number,number],project([Math.max(...xs),Math.max(...ys)]) as [number,number]];
          reset.current = () => map?.fitBounds(bounds, { padding: 22, duration: 0, maxZoom: 18 });
          reset.current();
          highlight.current = ids => map?.setFilter("preview-selected", ["in", ["get","id"], ["literal",ids]]);
          choose.current = (id) => {
            const parcel = parcels.find(p => p.id === Number(id)) ?? null;
            if (!parcel) return;
            setSelected(prev => prev.some(p=>p.id===parcel.id) ? prev : [...prev,parcel]);
            setDetailsOpen(true);
          };
          map.on("click", "preview-fill", (event) => {
            const id = map?.queryRenderedFeatures(event.point, {layers:["preview-fill"]})[0]?.properties?.id;
            if (id !== undefined) choose.current?.(Number(id));
          });
          for (const parcel of parcels) {
            const label = document.createElement("span");
            label.textContent = parcel.plot;
            label.style.cssText = "font:700 11px system-ui;color:#042A46;text-shadow:0 0 3px white,0 0 2px white;pointer-events:none";
            new lib.Marker({element:label}).setLngLat(parcel.label).addTo(map);
          }
        });
      }
      map.on("error", () => { if (!disposed) setFailed(true); });
    }).catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; reset.current = null; choose.current = null; highlight.current = null; map?.remove(); };
  }, [active, parcels, referenceOnly]);
  useEffect(() => {
    if (!active) return;
    // Selection highlighting is synchronized through the map callback below.
    highlight.current?.(selected.map(p=>p.id));
  }, [selected, active]);
  return <section className="overflow-hidden rounded-2xl border border-stone bg-white">
    <div className="flex flex-wrap items-center justify-between gap-3 bg-[#042A46] p-4 text-white">
      <h3 className="font-bold">{ar ? "خريطة موقع المشروع" : "Project location map"}</h3>
      <button type="button" className="rounded-lg bg-[#F7CE1C] px-4 py-2 font-bold text-[#042A46]" onClick={() => { setFailed(false); setSelected([]); setDetailsOpen(false); setActive(!active); }}>{active ? (ar ? "إغلاق الخريطة" : "Close map") : (ar ? "عرض خريطة الطرق" : "Show road map")}</button>
    </div>
    {referenceOnly ? <p className="bg-amber-50 p-3 text-sm font-semibold text-amber-950">{ar ? "معاينة محلية فوق خريطة شوارع. مواضع القطع تقريبية وغير معتمدة مساحيًا." : "Local street-map preview. Plot positions are approximate and have not been surveyed."}</p> : <>
    <p className="p-3 text-sm">{ar ? "المخطط 722 ج / س — رسم تقريبي من الصور، غير معتمد مساحيًا. الألوان للفئات السعرية الأولية وليست حالة البيع." : "Plan 722 J/S — Approximate screenshot-derived sketch, not surveyed boundaries. Colors indicate preliminary pricing tiers, not sale status."}</p>
    <div className="grid grid-cols-2 gap-2 px-3 pb-3 sm:grid-cols-4">{[2800,3000,3200,3500].map((rate,i)=><div key={rate} className="flex items-center gap-2 text-sm"><span className="h-4 w-4 rounded border border-stone" style={{background:["#CDAF73","#B2C58F","#8BB695","#347359"][i]}} />{rate.toLocaleString(locale)} {ar ? "ر.س/م²" : "SAR/m²"}</div>)}</div>
    </>}
    {active && <form className="flex gap-2 px-3 pb-3" onSubmit={e=>{e.preventDefault();const id=Number(search.replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d))));if(parcels.some(p=>p.id===id)) choose.current?.(id);}}><input aria-label={ar?"رقم القطعة":"Plot number"} placeholder={ar?"رقم القطعة 1–71":"Plot number 1–71"} value={search} onChange={e=>setSearch(e.target.value)} inputMode="numeric" className="min-w-0 flex-1 rounded-lg border p-2"/><button className="rounded-lg bg-[#042A46] px-4 text-white">{ar?"تحديد":"Select"}</button></form>}
    {active && <div className="relative">
      <div ref={host} className="h-[78dvh] min-h-72 w-full" />
      <button type="button" onClick={() => reset.current?.()} className="absolute bottom-10 start-3 rounded-lg bg-[#042A46] px-4 py-2 font-bold text-white shadow">{ar ? "عرض كامل المخطط" : "Fit plan"}</button>
    </div>}
    {active && selected.length > 0 && <div className="flex gap-2 p-3"><button type="button" onClick={()=>setDetailsOpen(true)} className="flex-1 rounded-xl bg-[#042A46] p-3 font-bold text-white">{ar?"تفاصيل القطع":"Plot details"} ({selected.length})</button><button type="button" onClick={()=>{setSelected([]);setDetailsOpen(false);}} className="rounded-xl border p-3">{ar?"مسح التحديد":"Clear selection"}</button></div>}
    {active && detailsOpen && selected.length > 0 && <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/60 sm:items-center" onClick={()=>setDetailsOpen(false)}>
      <section role="dialog" aria-modal="true" aria-label={ar?"تفاصيل القطع":"Plot details"} className="max-h-[85dvh] w-full max-w-xl overflow-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==="Escape")setDetailsOpen(false);}}>
        <header className="border-b-4 border-[#F7CE1C] bg-[#042A46] p-5 text-white"><div className="flex items-center justify-between"><h3 className="text-xl font-bold">{ar?"تفاصيل القطع":"Plot details"}</h3><button autoFocus type="button" aria-label={ar?"إغلاق":"Close"} onClick={()=>setDetailsOpen(false)} className="text-3xl">×</button></div><p className="mt-3 rounded-xl border border-[#F7CE1C]/50 p-3 text-sm">{ar?"أغلق النافذة لاختيار المزيد من القطع من الخريطة.":"Close to select more plots on the map."}</p></header>
        <div className="space-y-2 p-4">
          {referenceOnly ? <p>{ar ? "رقم القطعة على الرسم المرجعي:" : "Plot number on the reference drawing:"} <strong>{selected.map(p => p.plot).join("، ")}</strong></p> : <>
          {[[ar?"رقم القطعة":"Plot number",selected.map(p=>p.plot).join("، ")],[ar?"رقم البلوك":"Block",confirmed.map(r=>r?.block_number ?? (ar?"غير مؤكد":"Unconfirmed")).join("، ")],[ar?"الحالة":"Status",confirmed.map(r=>r ? parcelStatuses[r.status][locale] : (ar?"غير مؤكدة":"Unconfirmed")).join("، ")],[ar?"المساحة (م²)":"Area (m²)",fmt(area)],[ar?"سعر المتر (ر.س)":"Rate (SAR/m²)",Array.from(new Set(records.map(r=>r?.price_per_m2_sar))).map(n=>fmt(n??null)).join("، ")],[ar?"إجمالي سعر الشراء (ر.س)":"Purchase total (SAR)",fmt(total)]].map(([label,value],i)=><div key={label} className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${i===5?"border-[#F7CE1C] bg-amber-50":"border-slate-200 bg-slate-50"}`}><span>{label}</span><strong>{value}</strong></div>)}
          {[[ar?"السعي شامل الضريبة":"Brokerage incl. VAT",fee,"bg-amber-50"],[ar?"ضريبة التصرفات العقارية":"Transfer tax",tax,"bg-red-50"],[ar?"الإجمالي التقديري":"Estimated grand total",grand,"bg-emerald-50"]].map(([label,value,style])=><div key={String(label)} className={"flex justify-between gap-2 rounded-xl border p-3 "+style}><span>{label}</span><strong>{fmt(value as number|null)}</strong></div>)}
          <div className="flex flex-wrap gap-2">{selected.map(p=><button key={p.id} type="button" onClick={()=>setSelected(prev=>prev.filter(item=>item.id!==p.id))} className="rounded-lg border px-3 py-2" aria-label={(ar?"إزالة القطعة ":"Remove plot ")+p.plot}>{p.plot} ×</button>)}</div>
          <p className="rounded-xl bg-amber-50 p-3 text-sm">{ar?"أسعار أولية وحدود تقريبية. الرسوم تقديرية وفق إعدادات الإدارة، ولا تمثل التزامًا نهائيًا.":"Preliminary prices and approximate boundaries. Fees are estimates based on admin settings, not a final obligation."}</p>
          </>}
          {contact && <SalesWhatsApp locale={locale} phone={phone} message={(ar?"استفسار عن قطع الدوحة هيلز: ":"Doha Hills plot inquiry: ")+selected.map(p=>p.plot).join(", ")} label={ar?"التواصل عبر واتساب":"Contact via WhatsApp"} className="block w-full rounded-xl bg-green-700 p-3 text-center font-bold text-white" />}
          <button type="button" className="w-full rounded-xl bg-[#042A46] p-3 font-bold text-white" onClick={()=>setDetailsOpen(false)}>{ar?"متابعة تحديد القطع":"Continue selecting"}</button>
          <button type="button" className="w-full rounded-xl border p-3" onClick={()=>{setSelected([]);setDetailsOpen(false);}}>{ar?"مسح التحديد":"Clear selection"}</button>
        </div>
      </section>
    </div>}
    {failed && <p role="alert" className="p-3">{ar ? "تعذر تحميل بعض عناصر الخريطة. يمكنك استخدام الرسم الهندسي أدناه." : "Some map resources could not load. Use the engineering drawing below."}</p>}
  </section>;
}
