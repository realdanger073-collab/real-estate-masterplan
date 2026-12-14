"use client";

import type { Map } from "maplibre-gl";
import type { Position } from "@/lib/parcel-plan";

export type SatelliteImage = {
  url: string;
  coordinates: [Position, Position, Position, Position];
  date: string;
};

// Rasterized local number glyphs stay readable even if remote font tiles fail.
export function addPlotNumberImages(map: Map, numbers: readonly (string | number)[]) {
  for (const number of new Set(numbers.map(String))) {
    if (!/^[0-9]{1,6}$/.test(number) || map.hasImage("plot-number-" + number)) continue;
    const canvas = document.createElement("canvas");
    const width = Math.ceil(number.length * 7.3 + 3);
    canvas.width = width * 2; canvas.height = 15 * 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    ctx.scale(2, 2);
    ctx.font = "700 13px Arial, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineJoin = "round"; ctx.lineWidth = 1.8; ctx.strokeStyle = "#FFFDF7";
    ctx.strokeText(number, width / 2, 7.5);
    ctx.fillStyle = "#000000"; ctx.fillText(number, width / 2, 7.5);
    map.addImage("plot-number-" + number, ctx.getImageData(0, 0, canvas.width, canvas.height), { pixelRatio: 2 });
  }
}

export const plotNumberLayout = {
  "icon-image": ["concat", "plot-number-", ["to-string", ["get", "number"]]],
  "icon-size": ["interpolate", ["linear"], ["zoom"], 13, .75, 16, .85, 18, 1, 20, 1.25, 22, 1.4],
  "icon-anchor": "center",
  "icon-padding": 0,
  "icon-allow-overlap": false,
} satisfies NonNullable<import("maplibre-gl").SymbolLayerSpecification["layout"]>;

export const densePlotNumberLayout = { ...plotNumberLayout, "icon-size": ["interpolate", ["linear"], ["zoom"], 13, .68, 16, .72, 18, .88, 19, 1, 20, 1.2, 22, 1.4] } satisfies NonNullable<import("maplibre-gl").SymbolLayerSpecification["layout"]>;

export const engineeringBasemap = "https://tiles.openfreemap.org/styles/liberty";
export function engineeringPaper(): import("maplibre-gl").StyleSpecification {
  return { version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf", sources: {},
    layers: [{ id: "paper", type: "background", paint: { "background-color": "#F7F3E9" } }] };
}
export function styleEngineeringBasemap(map: Map) {
  for (const layer of map.getStyle().layers) {
    if (layer.type === "background") map.setPaintProperty(layer.id, "background-color", "#F7F3E9");
    if (layer.type === "line" && /road|street|highway/i.test(layer.id) && !/rail|bridge|tunnel/i.test(layer.id))
      map.setPaintProperty(layer.id, "line-color", /casing|outline/i.test(layer.id) ? "#B49B62" : "#FFFFFF");
  }
}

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
  const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-[#042A46]/20 bg-white px-3 text-xs font-bold text-[#042A46] hover:border-[#042A46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#042A46] aria-pressed:bg-[#042A46] aria-pressed:text-white disabled:opacity-50";
  return <div dir="ltr" className="pointer-events-none absolute inset-x-2 top-3 z-10 flex flex-wrap gap-2 pe-12">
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
