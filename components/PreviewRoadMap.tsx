"use client";
import type { CadParcel } from "@/lib/cad-review";
import { useEffect, useRef, useState } from "react";

type MapInstance = { remove(): void; fitBounds(bounds: [[number,number],[number,number]], options: {padding:number; duration:number; maxZoom:number}): void; setFilter(layer:string, filter:unknown): void; queryRenderedFeatures(point: unknown, options: {layers:string[]}): {properties?: {id?: number}}[]; addSource(id: string, source: unknown): void; addLayer(layer: unknown): void; addControl(control: unknown): void; on(event: string, callback: () => void): void; on(event: string, layer: string, callback: (event: {point:unknown}) => void): void };
type MapLibrary = { Map: new (options: { container: HTMLElement; style: string; center: [number, number]; zoom: number }) => MapInstance; NavigationControl: new () => unknown };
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
export function PreviewRoadMap({ locale, parcels }: { locale: "ar" | "en"; parcels: CadParcel[] }) {
  const ar = locale === "ar";
  const [active, setActive] = useState(true);
  const [selected, setSelected] = useState<CadParcel | null>(null);
  const reset = useRef<(() => void) | null>(null);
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
        map.addSource("official-reference", {type:"geojson",data:{type:"FeatureCollection",features:[
          {type:"Feature",properties:{label:"1"},geometry:{type:"Point",coordinates:[39.1376944,21.8377222]}},
          {type:"Feature",properties:{label:"25"},geometry:{type:"Point",coordinates:[39.1342778,21.8336111]}}
        ]}});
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
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
        const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
        // Experimental translation only: assumes metres and north-up; not a surveyed CRS.
        const project = ([x,y]: [number,number]) => [39.13666666666667 + (x-cx)/(111320*Math.cos(21.83655555555556*Math.PI/180)), 21.83655555555556 + (y-cy)/110700];
        const features = parcels.map(p => ({ type: "Feature", properties: { id: p.id, plot: p.plot, block: p.block }, geometry: { type: "Polygon", coordinates: [p.ring.map(project)] } }));
        const labels = parcels.map(p => ({ type: "Feature", properties: { plot: p.plot }, geometry: { type: "Point", coordinates: project(p.label) } }));
        map.on("load", () => {
          if (disposed || !map) return;
          map.addSource("preview-parcels", { type: "geojson", data: { type: "FeatureCollection", features } });
          map.addLayer({ id: "preview-fill", type: "fill", source: "preview-parcels", paint: { "fill-color": "#D4C6A1", "fill-opacity": 0.58 } });
          map.addLayer({ id: "preview-outline", type: "line", source: "preview-parcels", paint: { "line-color": "#806323", "line-width": 1.2 } });
          map.addLayer({ id: "preview-selected", type: "fill", source: "preview-parcels", filter: ["==", ["get","id"], -1], paint: { "fill-color": "#F7CE1C", "fill-opacity": 0.9 } });
          const bounds: [[number,number],[number,number]] = [project([Math.min(...xs),Math.min(...ys)]) as [number,number],project([Math.max(...xs),Math.max(...ys)]) as [number,number]];
          reset.current = () => map?.fitBounds(bounds, { padding: 36, duration: 0, maxZoom: 17 });
          reset.current();
          map.on("click", "preview-fill", (event) => {
            const id = map?.queryRenderedFeatures(event.point, {layers:["preview-fill"]})[0]?.properties?.id;
            const parcel = parcels.find(p => p.id === Number(id)) ?? null;
            setSelected(parcel);
            map?.setFilter("preview-selected", ["==", ["get","id"], parcel?.id ?? -1]);
          });
          map.addSource("preview-labels", { type: "geojson", data: { type: "FeatureCollection", features: labels } });
          map.addLayer({ id: "preview-label", type: "symbol", source: "preview-labels", minzoom: 16, layout: { "text-field": ["get","plot"], "text-size": 11 }, paint: { "text-color": "#042A46", "text-halo-color": "#FFFFFF", "text-halo-width": 1 } });
        });
      }
      map.on("error", () => { if (!disposed) setFailed(true); });
    }).catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; reset.current = null; map?.remove(); };
  }, [active, parcels]);
  return <section className="overflow-hidden rounded-2xl border border-stone bg-white">
    <div className="flex flex-wrap items-center justify-between gap-3 bg-[#042A46] p-4 text-white">
      <h3 className="font-bold">{ar ? "خريطة موقع المشروع" : "Project location map"}</h3>
      <button type="button" className="rounded-lg bg-[#F7CE1C] px-4 py-2 font-bold text-[#042A46]" onClick={() => { setFailed(false); setSelected(null); setActive(!active); }}>{active ? (ar ? "إغلاق الخريطة" : "Close map") : (ar ? "عرض خريطة الطرق" : "Show road map")}</button>
    </div>
    <p className="p-3 text-sm">{ar ? "المخطط 722 ج / س — النقطتان 1 و25 مرجعان تقريبيان من المستخدم، وليستا حدود ملكية. يجري التحقق من حدود القطع الـ71." : "Plan 722 J/S — points 1 and 25 are approximate user-provided references, not property boundaries. The 71 parcel boundaries remain under review."}</p>
    {active && <div className="relative">
      <div ref={host} className="h-[70dvh] min-h-72 w-full" />
      <button type="button" onClick={() => reset.current?.()} className="absolute bottom-10 start-3 rounded-lg bg-[#042A46] px-4 py-2 font-bold text-white shadow">{ar ? "عرض كامل المخطط" : "Fit plan"}</button>
    </div>}
    {active && selected && <div className="border-t border-stone p-4" aria-live="polite"><h4 className="font-bold">{ar ? "قطعة " : "Plot "}{selected.plot} · {ar ? "بلوك " : "Block "}{selected.block}</h4><p>{ar ? "المساحة حسب الرسم: " : "Drawing area: "}{selected.area || "—"}</p><p className="text-sm">{ar ? "بيانات هندسية أولية؛ السعر والتوفر غير مربوطين بعد." : "Preliminary engineering data; price and availability not linked."}</p></div>}
    {failed && <p role="alert" className="p-3">{ar ? "تعذر تحميل بعض عناصر الخريطة. يمكنك استخدام الرسم الهندسي أدناه." : "Some map resources could not load. Use the engineering drawing below."}</p>}
  </section>;
}
