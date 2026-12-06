"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function DeferredPlanMap({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!frame.current || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setVisible(true);
    }, { rootMargin: "240px" });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  return <div ref={frame}>{visible ? children : <div aria-hidden="true" className="h-[calc(100dvh-5rem)] min-h-96 bg-[#F7F3E9]" />}</div>;
}
