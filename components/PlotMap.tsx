"use client";

import { useRef, useState, type PointerEvent, type WheelEvent, type MouseEvent as ReactMouseEvent, type KeyboardEvent } from "react";
import { MAP_VIEWBOX } from "@/data/map-config";

interface PlotMapProps {
  ariaLabel: string;
  controlsLabels: { zoomIn: string; zoomOut: string; reset: string; zoomLevel: string; group: string; attribution: string; demoOverlay: string };
}

export function PlotMap({ ariaLabel, controlsLabels }: PlotMapProps) {
  const initialView: { x: number; y: number; width: number; height: number } = { x: 0, y: 0, width: MAP_VIEWBOX.width, height: MAP_VIEWBOX.height };
  const [view, setView] = useState(initialView);
  const zoomPercent = Math.round((MAP_VIEWBOX.width / view.width) * 100);
  const dragRef = useRef<{ pointerId: number; x: number; y: number; viewX: number; viewY: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);

  function zoom(factor: number, anchorX = view.x + view.width / 2, anchorY = view.y + view.height / 2) {
    setView((current) => {
      const width = Math.min(MAP_VIEWBOX.width, Math.max(160, current.width * factor));
      const height = width * (MAP_VIEWBOX.height / MAP_VIEWBOX.width);
      const ratio = width / current.width;
      return {
        x: Math.max(0, Math.min(MAP_VIEWBOX.width - width, anchorX - (anchorX - current.x) * ratio)),
        y: Math.max(0, Math.min(MAP_VIEWBOX.height - height, anchorY - (anchorY - current.y) * ratio)),
        width,
        height,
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

  function handleKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      zoom(0.8);
      return;
    }
    if (event.key === "-") {
      event.preventDefault();
      zoom(1.25);
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      setView(initialView);
      return;
    }
    const stepX = view.width * 0.08;
    const stepY = view.height * 0.08;
    const offsets: Record<string, { x: number; y: number }> = {
      ArrowLeft: { x: stepX, y: 0 },
      ArrowRight: { x: -stepX, y: 0 },
      ArrowUp: { x: 0, y: stepY },
      ArrowDown: { x: 0, y: -stepY },
    };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    setView((current) => ({
      ...current,
      x: Math.max(0, Math.min(MAP_VIEWBOX.width - current.width, current.x + offset.x)),
      y: Math.max(0, Math.min(MAP_VIEWBOX.height - current.height, current.y + offset.y)),
    }));
  }

  return (
    <div className="awaed-public-plot-map relative">
      <div className="absolute right-3 top-3 z-10 flex flex-col overflow-hidden rounded-xl border border-white/70 bg-white/95 shadow-lg backdrop-blur" dir="ltr" role="group" aria-label={controlsLabels.group}>
        <button type="button" aria-label={controlsLabels.zoomIn} title={controlsLabels.zoomIn} onClick={() => zoom(0.8)} className="grid size-11 place-items-center text-xl font-semibold text-slate-700 hover:bg-slate-100">+</button>
        <div className="h-px bg-slate-200" />
        <button type="button" aria-label={controlsLabels.zoomOut} title={controlsLabels.zoomOut} onClick={() => zoom(1.25)} className="grid size-11 place-items-center text-xl font-semibold text-slate-700 hover:bg-slate-100">−</button>
        <div className="h-px bg-slate-200" />
        <output className="px-2 py-1 text-center text-[10px] font-semibold tabular-nums text-slate-500" aria-live="polite" aria-label={`${controlsLabels.zoomLevel}: ${zoomPercent}%`}>{zoomPercent}%</output>
        <div className="h-px bg-slate-200" />
        <button type="button" aria-label={controlsLabels.reset} title={controlsLabels.reset} onClick={() => setView(initialView)} className="grid size-11 place-items-center text-xs font-semibold text-slate-700 hover:bg-slate-100">↺</button>
      </div>
      <svg
        viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-description="Use arrow keys to pan, plus and minus to zoom, and Home to reset."
        className="h-auto w-full cursor-grab touch-none select-none active:cursor-grabbing"
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label={ariaLabel}
        aria-roledescription="masterplan image"
        direction="ltr"
      >
        <rect x="0" y="0" width={MAP_VIEWBOX.width} height={MAP_VIEWBOX.height} fill="#e7e2d7" />
        <image href="/awaed-masterplan.jpg..JPG" x="0" y="0" width={MAP_VIEWBOX.width} height={MAP_VIEWBOX.height} preserveAspectRatio="xMidYMid meet" />
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2 text-[10px] text-slate-500" dir="ltr">
        <span>Awaed Real Estate · Masterplan</span>
        <span>{controlsLabels.demoOverlay}</span>
      </div>
    </div>
  );
}
