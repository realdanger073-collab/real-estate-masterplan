"use client";

import { useRef, useState, type SVGProps } from "react";

export function usePlanViewport(planWidth: number, planHeight: number) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const pinch = useRef<{ distance: number; zoom: number; anchor: { x: number; y: number } } | null>(null);
  const width = planWidth / zoom;
  const height = planHeight / zoom;
  function limitOffset(x: number, y: number, scale: number) {
    const horizontal = (planWidth - planWidth / scale) / 2;
    const vertical = (planHeight - planHeight / scale) / 2;
    return { x: Math.min(horizontal, Math.max(-horizontal, x)), y: Math.min(vertical, Math.max(-vertical, y)) };
  }
  function adjustZoom(factor: number) {
    const next = Math.min(8, Math.max(1, zoom * factor));
    setZoom(next);
    setOffset((old) => limitOffset(old.x, old.y, next));
  }
  function reset() { setZoom(1); setOffset({ x: 0, y: 0 }); }

  function touchPosition(element: SVGSVGElement, a: React.Touch, b: React.Touch, scale: number) {
    const rect = element.getBoundingClientRect();
    const unitsPerPixel = Math.max(planWidth / rect.width, planHeight / rect.height) / scale;
    return {
      x: ((a.clientX + b.clientX) / 2 - rect.left - rect.width / 2) * unitsPerPixel,
      y: ((a.clientY + b.clientY) / 2 - rect.top - rect.height / 2) * unitsPerPixel,
    };
  }

  const svgProps: SVGProps<SVGSVGElement> = {
      viewBox: [(planWidth - width) / 2 + offset.x, (planHeight - height) / 2 + offset.y, width, height].join(" "),
      style: { touchAction: "none" },
      tabIndex: 0,
      onKeyDown: (event) => {
        if (event.target !== event.currentTarget) return;
        const directions: Record<string, [number, number]> = {
          ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
        };
        const direction = directions[event.key];
        if (!direction || zoom <= 1) return;
        event.preventDefault();
        setOffset((old) => limitOffset(old.x + direction[0] * width / 12, old.y + direction[1] * height / 12, zoom));
      },
      onTouchStart: (event) => {
        if (event.touches.length !== 2) return;
        const [a, b] = Array.from(event.touches);
        const center = touchPosition(event.currentTarget, a, b, zoom);
        pinch.current = {
          distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
          zoom,
          anchor: { x: offset.x + center.x, y: offset.y + center.y },
        };
        drag.current = null;
        ignoreClick.current = true;
      },
      onTouchMove: (event) => {
        const gesture = pinch.current;
        if (event.touches.length !== 2 || !gesture) return;
        const [a, b] = Array.from(event.touches);
        const next = Math.min(8, Math.max(1, gesture.zoom * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / gesture.distance));
        const center = touchPosition(event.currentTarget, a, b, next);
        setZoom(next);
        setOffset(limitOffset(gesture.anchor.x - center.x, gesture.anchor.y - center.y, next));
      },
      onTouchEnd: () => { pinch.current = null; },
      onTouchCancel: () => { pinch.current = null; },
      onPointerDown: (event) => { if (event.isPrimary && event.button === 0) { ignoreClick.current = false; drag.current = { x: event.clientX, y: event.clientY, moved: false }; } },
      onPointerMove: (event) => {
        const point = drag.current;
        if (!point || pinch.current || !event.isPrimary || zoom <= 1) return;
        const dx = event.clientX - point.x, dy = event.clientY - point.y;
        if (!point.moved && Math.hypot(dx, dy) < 5) return;
        if (!point.moved) event.currentTarget.setPointerCapture(event.pointerId);
        point.x = event.clientX; point.y = event.clientY; point.moved = true;
        const rect = event.currentTarget.getBoundingClientRect();
        const scale = Math.max(width / rect.width, height / rect.height);
        setOffset((old) => limitOffset(old.x - dx * scale, old.y - dy * scale, zoom));
      },
      onPointerUp: () => { ignoreClick.current = ignoreClick.current || (drag.current?.moved ?? false); drag.current = null; },
      onPointerCancel: () => { drag.current = null; },
      onPointerLeave: () => { if (!drag.current?.moved) drag.current = null; },
  };
  return { zoom, offset, adjustZoom, reset, svgProps, ignoreClick };
}
