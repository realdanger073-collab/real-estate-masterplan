"use client";
import { useEffect, useRef, useState } from "react";

type MapInstance = { remove(): void; addControl(control: unknown): void; on(event: string, callback: () => void): void };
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
export function PreviewRoadMap({ locale }: { locale: "ar" | "en" }) {
  const ar = locale === "ar";
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active) return;
    let disposed = false;
    let map: MapInstance | undefined;
    loadLibrary().then((lib) => {
      if (disposed || !host.current) return;
      map = new lib.Map({ container: host.current, style: "https://tiles.openfreemap.org/styles/liberty", center: [39.137339883581866, 21.836464935573762], zoom: 14 });
      map.addControl(new lib.NavigationControl());
      map.on("error", () => { if (!disposed) setFailed(true); });
    }).catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; map?.remove(); };
  }, [active]);
  return <section className="overflow-hidden rounded-2xl border border-stone bg-white">
    <div className="flex flex-wrap items-center justify-between gap-3 bg-[#042A46] p-4 text-white">
      <h3 className="font-bold">{ar ? "خريطة موقع المشروع" : "Project location map"}</h3>
      <button type="button" className="rounded-lg bg-[#F7CE1C] px-4 py-2 font-bold text-[#042A46]" onClick={() => { setFailed(false); setActive(!active); }}>{active ? (ar ? "إغلاق الخريطة" : "Close map") : (ar ? "عرض خريطة الطرق" : "Show road map")}</button>
    </div>
    <p className="p-3 text-sm">{ar ? "موقع مرجعي أولي؛ حدود الأراضي غير معتمدة جغرافيًا وتظهر في الرسم الهندسي المنفصل أدناه." : "Preliminary reference location; unverified parcel boundaries are shown separately below."}</p>
    {active && <div ref={host} className="h-[60dvh] min-h-72 w-full" />}
    {failed && <p role="alert" className="p-3">{ar ? "تعذر تحميل بعض عناصر الخريطة. يمكنك استخدام الرسم الهندسي أدناه." : "Some map resources could not load. Use the engineering drawing below."}</p>}
  </section>;
}
