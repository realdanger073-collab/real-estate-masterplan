"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function DeferredPlanMap({ children, rootMargin = "240px", threshold = 0 }: { children: ReactNode; rootMargin?: string; threshold?: number }) {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!frame.current || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    let task = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < threshold) return;
      observer.disconnect();
      // Let a map-link tap scroll and paint before starting the geographic renderer.
      task = requestAnimationFrame(() => { task = requestAnimationFrame(() => setVisible(true)); });
    }, { rootMargin, threshold });
    observer.observe(frame.current);
    return () => { observer.disconnect(); cancelAnimationFrame(task); };
  }, [rootMargin, threshold]);

  return <div ref={frame}>{visible ? children : <div aria-hidden="true" className="h-[calc(100dvh-5rem)] min-h-96 bg-[#F7F3E9]" />}</div>;
}
