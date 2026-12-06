"use client";

import type { Map } from "maplibre-gl";
import type { Position } from "@/lib/parcel-plan";

export type SatelliteImage = {
  url: string;
  coordinates: [Position, Position, Position, Position];
  date: string;
};

const source = "engineering-satellite";

export function showSatellite(map: Map, image: SatelliteImage, visible: boolean, below?: string) {
  if (!map.getLayer(source)) {
    if (!visible) return;
    map.addSource(source, { type: "image", url: image.url, coordinates: image.coordinates });
    map.addLayer({
      id: source, type: "raster", source,
      paint: { "raster-fade-duration": 160 },
    }, below);
    return;
  }
  map.setLayoutProperty(source, "visibility", visible ? "visible" : "none");
}

export function PlanMapControls({ arabic, satellite, toggleSatellite, ready = true, fullscreen, toggleFullscreen }: {
  arabic: boolean;
  satellite: boolean;
  toggleSatellite?: () => void;
  ready?: boolean;
  fullscreen?: boolean;
  toggleFullscreen?: () => void;
}) {
  const mode = satellite ? (arabic ? "المخطط الهندسي" : "Engineering plan") : (arabic ? "القمر الصناعي" : "Satellite");
  const expand = fullscreen ? (arabic ? "إنهاء ملء الشاشة" : "Exit full screen") : (arabic ? "ملء الشاشة" : "Full screen");
  const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#042A46]/15 bg-white px-2 text-xs font-bold text-[#042A46] shadow-sm hover:border-[#042A46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#042A46] disabled:opacity-50";
  return <div dir="ltr" className="pointer-events-none absolute inset-x-2 top-3 z-10 flex flex-wrap gap-1.5 pe-9">
    {toggleSatellite && <button type="button" aria-pressed={satellite} onClick={toggleSatellite} disabled={!ready}
      dir={arabic ? "rtl" : "ltr"} className={button + " pointer-events-auto"}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-4">
        <path d={satellite ? "m3 7 6-3 6 3 6-3v13l-6 3-6-3-6 3zM9 4v13m6-10v13" : "M3 5h18v14H3zM4 16l5-5 4 4 3-3 4 4M15 8h1"} />
      </svg>
      {mode}
    </button>}
    {toggleFullscreen && <button type="button" aria-label={expand} title={expand} aria-pressed={fullscreen}
      onClick={toggleFullscreen} className={button + " pointer-events-auto w-11 px-0"}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-4">
        <path d={fullscreen ? "M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5" : "M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"} />
      </svg>
    </button>}
  </div>;
}

export function SatelliteCredit({ image }: { image: SatelliteImage }) {
  return <p dir="ltr" className="pointer-events-none absolute bottom-1 left-1 z-10 rounded bg-white/95 px-2 py-1 text-[10px] text-[#042A46]">
    Contains modified Copernicus Sentinel data {image.date.slice(0, 4)} · <time dateTime={image.date}>{image.date}</time>
  </p>;
}
