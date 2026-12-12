"use client";

import { useEffect, useRef, useState } from "react";

export function GalleryVideo({ label, src, poster, className }: { label: string; src: string; poster: string; className: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    if (!("IntersectionObserver" in window)) {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearViewport(true);
        observer.disconnect();
      }
    }, { rootMargin: "320px" });
    observer.observe(player);
    return () => observer.disconnect();
  }, []);

  return (
    <video ref={video} src={src}
      poster={nearViewport ? poster : undefined}
      width={1280} height={720} controls playsInline preload="none"
      className={className} aria-label={label}
      onFocus={() => setNearViewport(true)} />
  );
}
