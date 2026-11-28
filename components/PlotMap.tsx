"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type WheelEvent, type MouseEvent as ReactMouseEvent } from "react";
import { MAP_VIEWBOX, type Plot, type PlotStatus } from "@/data/demo-plots";

interface PlotMapProps {
  plots: Plot[];
  statusLabels: Record<PlotStatus, string>;
  ariaLabel: string;
  /** When omitted the map is a static illustration. */
  onSelect?: (id: string) => void;
  selectedId?: string | null;
  /** Plots with another status are dimmed and not selectable. */
  activeStatus?: PlotStatus | "all";
  controlsLabels?: { zoomIn: string; zoomOut: string; reset: string; zoomLevel: string; group: string; attribution: string; demoOverlay: string };
}

const fillVar: Record<PlotStatus, string> = {
  available: "var(--color-available)",
  reserved: "var(--color-reserved)",
  sold: "var(--color-sold)",
};

// Tile coordinates are static for this illustrative map; compute them once, not on every interaction render.
const OSM_TILE_IMAGES = Array.from({ length: 20 }, (_, index) => {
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
    href: `https://tile.openstreetmap.org/${zoom}/${tileX}/${tileY}.png`,
    x: (tileX - centerX) * 256 + 500,
    y: (tileY - centerY) * 256 + 320,
  };
});

export function PlotMap({
  plots,
  statusLabels,
  ariaLabel,
  onSelect,
  selectedId = null,
  activeStatus = "all",
  controlsLabels = { zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Reset view", zoomLevel: "Zoom level", group: "Map zoom controls", attribution: "OpenStreetMap contributors", demoOverlay: "Demo plot overlays — not official parcel boundaries" },
}: PlotMapProps) {
  const interactive = Boolean(onSelect);
  const initialView: { x: number; y: number; width: number; height: number } = {
    x: 0,
    y: 0,
    width: MAP_VIEWBOX.width,
    height: MAP_VIEWBOX.height,
  };
  const [view, setView] = useState(initialView);
  const zoomPercent = Math.round((MAP_VIEWBOX.width / view.width) * 100);
  const dragRef = useRef<{ pointerId: number; x: number; y: number; viewX: number; viewY: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);

  function zoom(factor: number, anchorX = view.x + view.width / 2, anchorY = view.y + view.height / 2) {
    setView((current) => {
      const width = Math.min(MAP_VIEWBOX.width, Math.max(180, current.width * factor));
      const height = width * (MAP_VIEWBOX.height / MAP_VIEWBOX.width);
      const ratio = width / current.width;
      const x = anchorX - (anchorX - current.x) * ratio;
      const y = anchorY - (anchorY - current.y) * ratio;
      return {
        x: Math.max(0, Math.min(MAP_VIEWBOX.width - width, x)),
        y: Math.max(0, Math.min(MAP_VIEWBOX.height - height, y)),
        width,
        height,
      };
    });
  }

  function handleDoubleClick(event: ReactMouseEvent<SVGSVGElement>) {\n    const bounds = event.currentTarget.getBoundingClientRect();\n    const pointX = view.x + ((event.clientX - bounds.left) / bounds.width) * view.width;\n    const pointY = view.y + ((event.clientY - bounds.top) / bounds.height) * view.height;\n    zoom(0.8, pointX, pointY);\n  }\n\n  function handleWheel(event: WheelEvent<SVGSVGElement>) {
    event.preventDefault();
    const bounds = event.currentTarget.getBoundingClientRect();
    const pointX = view.x + ((event.clientX - bounds.left) / bounds.width) * view.width;
    const pointY = view.y + ((event.clientY - bounds.top) / bounds.height) * view.height;
    zoom(event.deltaY < 0 ? 0.88 : 1.14, pointX, pointY);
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
    const pixelDistance = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
    if (pixelDistance > 5) drag.moved = true;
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
      <div className="absolute right-3 top-3 z-10 flex flex-col overflow-hidden rounded-xl border border-ink/15 bg-white/95 shadow-sm backdrop-blur" dir="ltr" role="group" aria-label={controlsLabels.group}>
        <button type="button" aria-label={controlsLabels.zoomIn} title={controlsLabels.zoomIn} onClick={() => zoom(0.8)} className="grid size-10 place-items-center text-xl font-semibold hover:bg-stone focus-visible:z-10">+</button>
        <div className="h-px bg-ink/10" />
        <button type="button" aria-label={controlsLabels.zoomOut} title={controlsLabels.zoomOut} onClick={() => zoom(1.25)} className="grid size-10 place-items-center text-xl font-semibold hover:bg-stone focus-visible:z-10">−</button>
        <div className="h-px bg-ink/10" />
        <output className="px-2 py-1 text-center text-[10px] font-semibold tabular-nums text-ink-soft" aria-live="polite" aria-label={`${controlsLabels.zoomLevel}: ${zoomPercent}%`}>{zoomPercent}%</output>
        <div className="h-px bg-ink/10" />
        <button type="button" aria-label={controlsLabels.reset} title={controlsLabels.reset} onClick={() => setView(initialView)} className="grid size-10 place-items-center text-xs font-semibold hover:bg-stone focus-visible:z-10">↺</button>
      </div>
    <svg
      viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
      className="h-auto w-full cursor-grab touch-none select-none active:cursor-grabbing"
      onWheel={handleWheel}\n      onDoubleClick={handleDoubleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
      role={interactive ? "group" : "img"}
      aria-label={ariaLabel}
      aria-roledescription="interactive plot map"
      // Map geometry is the same in both languages; keep it left-to-right.
      direction="ltr"
    >
      <defs>
        {/* Pattern overlays so status is not communicated by color alone */}
        <pattern id="pat-sold" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="12" stroke="rgba(255,255,255,.35)" strokeWidth="4" />
        </pattern>
        <pattern id="pat-reserved" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="7" cy="7" r="2.2" fill="rgba(255,255,255,.4)" />
        </pattern>
      </defs>

      {/* Neutral fallback background remains visible while map tiles load or if a tile is unavailable. */}
      <rect x="0" y="0" width="1000" height="640" fill="#e8eee8" />
      {/* OpenStreetMap basemap centered on Al Riyadh Plan, Jeddah.
          Demo plots remain illustrative overlays and are not surveyed parcel boundaries. */}
      {OSM_TILE_IMAGES.map((tile) => (
        <image
          key={tile.key}
          href={tile.href}
          x={tile.x}
          y={tile.y}
          width="256"
          height="256"
          preserveAspectRatio="none"
        />
      ))}
      <rect x="0" y="0" width="1000" height="640" rx="18" fill="none" stroke="rgba(40,55,45,.22)" strokeWidth="2" pointerEvents="none" />

      {plots.map((p) => {
        const dimmed = activeStatus !== "all" && p.status !== activeStatus;
        const selected = p.id === selectedId;
        const { x, y, w, h } = p.shape;
        const select = () => onSelect?.(p.id);
        const onKey = (e: KeyboardEvent<SVGGElement>) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            select();
          }
        };
        const canInteract = interactive && !dimmed;

        return (
          <g
            key={p.id}
            className="plot-shape"
            opacity={dimmed ? 0.18 : 1}
            role={interactive ? "button" : undefined}
            tabIndex={canInteract ? 0 : undefined}
            aria-label={interactive ? `${p.label}, ${statusLabels[p.status]}` : undefined}
            aria-pressed={interactive ? selected : undefined}
            aria-disabled={interactive && dimmed ? true : undefined}
            onClick={canInteract ? () => {
              if (suppressClickRef.current) {
                suppressClickRef.current = false;
                return;
              }
              select();
            } : undefined}
            onKeyDown={canInteract ? onKey : undefined}
            style={{ cursor: canInteract ? "pointer" : "default" }}
          >
            <rect x={x} y={y} width={w} height={h} rx="6" fill={fillVar[p.status]} />
            {p.status === "sold" && <rect x={x} y={y} width={w} height={h} rx="6" fill="url(#pat-sold)" />}
            {p.status === "reserved" && <rect x={x} y={y} width={w} height={h} rx="6" fill="url(#pat-reserved)" />}
            <rect
              className="plot-outline"
              x={x}
              y={y}
              width={w}
              height={h}
              rx="6"
              fill="none"
              stroke={selected ? "var(--color-ink)" : "rgba(255,255,255,.55)"}
              strokeWidth={selected ? 6 : 2.5}
            />
            <text
              x={x + w / 2}
              y={y + h / 2}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="21"
              fontWeight="600"
              fill="#fff"
              stroke="rgba(0,0,0,.38)"
              strokeWidth="1.5"
              paintOrder="stroke"
              style={{ pointerEvents: "none" }}
            >
              {p.label}
            </text>
          </g>
        );
      })}
    </svg>
      <p className="px-2 pb-1 pt-2 text-end text-[10px] text-ink-soft" dir="ltr">
        © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap contributors</a>
        <span className="mx-1">·</span>
        <span>Demo plot overlays — not official parcel boundaries</span>
      </p>
    </div>
  );
}
