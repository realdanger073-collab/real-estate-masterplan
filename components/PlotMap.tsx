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
    const offsets: ...[truncated]