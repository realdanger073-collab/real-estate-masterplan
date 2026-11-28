"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type WheelEvent, type MouseEvent as ReactMouseEvent } from "react";
import { MAP_VIEWBOX, type Plot, type PlotStatus } from "@/data/demo-plots";

interface PlotMapProps {
  plots: Plot[];
  statusLabels: Record<PlotStatus, string>;
  ariaLabel: string;
  onSelect?: (id: string) => void;
  selectedId?: string | null;
  activeStatus?: PlotStatus | "all";
  controlsLabels?: { zoomIn: string; zoomOut: string; reset: string; zoomLevel: string; group: string; attribution: string; demoOverlay: string };
}

const fillVar: Record<PlotStatus, string> = {
  available: "#2879a8",
  reserved: "#c28b3e",
  sold: "#77828a",
};

const TILE_IMAGES = Array.from({ length: 20 }, (_, index) => {
  const column = index % 5;
  const row = Math.floor(index / 5);
  const zoom = 15;
  const latitude = 21.8782408473;
  const longitude = 39.1904152475;
  const scale = 2 ** zoom;
  const centerX = ((longitude + 180) / 360) * scale;
  const latRad = (latitude * Math.PI) / 180;
  const centerY = ((1 - Math.asinh(Math.tan(latRad)) / Math.PI) / 2) * scale;
  const tileX = Math.floor(centerX) + column - 2;
  const tileY = Math.floor(centerY) + row - 2;
  return {
    key: index,
    href: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${tileY}/${tileX}`,
    x: (tileX - centerX) * 256 + 500,
    y: (tileY - centerY) * 256 + 320,
  };
});

export function PlotMap({
  plots, statusLabels, ariaLabel, onSelect, selectedId = null, activeStatus = "all",
  controlsLabels = { zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Reset view", zoomLevel: "Zoom level", group: "Map zoom controls", attribution: "Esri, Maxar, Earthstar Geographics", demoOverlay: "Illustrative demo parcels — not official boundaries" },
}: PlotMapProps) {
  const interactive = Boolean(onSelect);
  const initialView = { x: 0, y: 0, width: MAP_VIEWBOX.width, height: MAP_VIEWBOX.height };
  const [view, setView] = useState(initialView);
  const zoomPercent = Math.round((MAP_VIEWBOX.width / view.width) * 100);
  const dragRef = useRef<{ pointerId: number; x: number; y: number; viewX: number; viewY: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);

  function zoom(factor: number, anchorX = view.x + view.width / 2, anchorY = view.y + view.height / 2) {
    setView((current) => {
      const width = Math.min(MAP_VIEWBOX.width, Math.max(180, current.width * factor));
      const height = width * (MAP_VIEWBOX.height / MAP_VIEWBOX.width);
      const ratio = width / current.width;
      return {
        x: Math.max(0, Math.min(MAP_VIEWBOX.width - width, anchorX - (anchorX - current.x) * ratio)),
        y: Math.max(0, Math.min(MAP_VIEWBOX.height - height, anchorY - (anchorY - current.y) * ratio)),
        width, height,
      };
    });
  }

  function handleDoubleClick(event: ReactMouseEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    zoom(0.8, view.x + ((event.clientX - bounds.left) / bounds.width) * view.width, view.y + ((event.clientY - bounds.top) / bounds.height) * view.height);
  }

  function handleWheel(event: WheelEvent<SVGSVGElement>) {
    event.preventDefault();
    const bounds = event.currentTarget.getBoundingClientRect();
    zoom(event.deltaY < 0 ? 0.88 : 1.14, view.x + ((event.clientX - bounds.left) / bounds.width) * view.width, view.y + ((event.clientY - bounds.top) / bounds.height) * view.height);
  }

  function handlePointerDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) return;
    suppressClickRef.current = false;
    dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, viewX: view.x, viewY: view.y, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 5) drag.moved = true;
    if (!drag.moved) return;
    const dx = ((event.clientX - drag.x) / bounds.width) * view.width;
    const dy = ((event.clientY - drag.y) / bounds.height) * view.height;
    setView((current) => ({
      ...current,
      x: Math.max(0, Math.min(MAP_VIEWBOX.width - current.width, drag.viewX - dx)),
      y: Math.max(0, Math.min(MAP_VIEWBOX.height - current.height, drag.viewY - dy)),
    }));
  }

  function handlePointerUp(event: PointerEvent<SVGSVGElement>) {
    const drag = dragRef.current;
    if (drag?.pointerId !== event.pointerId) return;
    if (drag.moved) suppressClickRef.current = true;
    dragRef.current = null;
  }

  return (
    <div className="relative">
      <div className="absolute right-3 top-3 z-10 flex flex-col overflow-hidden rounded-xl border border-white/70 bg-white/95 shadow-lg backdrop-blur" dir="ltr" role="group" aria-label={controlsLabels.group}>
        <button type="button" aria-label={controlsLabels.zoomIn} title={controlsLabels.zoomIn} onClick={() => zoom(0.8)} className="grid size-10 place-items-center text-xl font-semibold text-slate-700 hover:bg-slate-100">+</button>
        <div className="h-px bg-slate-200" />
        <button type="button" aria-label={controlsLabels.zoomOut} title={controlsLabels.zoomOut} onClick={() => zoom(1.25)} className="grid size-10 place-items-center text-xl font-semibold text-slate-700 hover:bg-slate-100">−</button>
        <div className="h-px bg-slate-200" />
        <output className="px-2 py-1 text-center text-[10px] font-semibold tabular-nums text-slate-500" aria-live="polite" aria-label={`${controlsLabels.zoomLevel}: ${zoomPercent}%`}>{zoomPercent}%</output>
        <div className="h-px bg-slate-200" />
        <button type="button" aria-label={controlsLabels.reset} title={controlsLabels.reset} onClick={() => setView(initialView)} className="grid size-10 place-items-center text-xs font-semibold text-slate-700 hover:bg-slate-100">↺</button>
      </div>
      <svg
        viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
        className="h-auto w-full cursor-grab touch-none select-none active:cursor-grabbing"
        onWheel={handleWheel} onDoubleClick={handleDoubleClick} onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp} onPointerCancel={handlePointerUp}
        role={interactive ? "group" : "img"} aria-label={ariaLabel} aria-roledescription="interactive plot map" direction="ltr"
      >
        <defs>
          <pattern id="satellite-tint" width="100%" height="100%"><rect width="100%" height="100%" fill="rgba(30,55,42,.10)" /></pattern>
          <filter id="parcel-shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#102b36" floodOpacity=".45" /></filter>
          <pattern id="selected-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="rgba(255,255,255,.34)" strokeWidth="3" /></pattern>
        </defs>
        <rect x="0" y="0" width="1000" height="640" fill="#e7e2d7" />
        <image href="/awaed-masterplan.jpg..JPG" x="0" y="0" width="1000" height="640" preserveAspectRatio="xMidYMid meet" />
        <rect x="0" y="0" width="1000" height="640" fill="rgba(20,38,34,.04)" pointerEvents="none" />
        <g transform="translate(22 22)">
          <rect width="190" height="34" rx="17" fill="rgba(12,34,39,.82)" stroke="rgba(255,255,255,.4)" />
          <circle cx="17" cy="17" r="5" fill="#9bd1a4" />
          <text x="30" y="21" fill="#fff" fontSize="12" fontWeight="600">AWAed MASTERPLAN</text>
        </g>
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2 text-[10px] text-slate-500" dir="ltr">
        <span>Imagery © Esri, Maxar, Earthstar Geographics</span>
        <span>{controlsLabels.demoOverlay}</span>
      </div>
    </div>
  );
}
