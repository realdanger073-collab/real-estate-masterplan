"use client";

import { useEffect, useRef, useState } from "react";

export function DohaGalleryVideo({ label }: { label: string }) {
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
    <video ref={video} src="/doha-hills/site-clip.mp4"
      poster={nearViewport ? "/doha-hills/site-real-overview-medium.webp" : undefined}
      width={1280} height={960} controls playsInline preload="none"
      className="mx-auto mt-5 aspect-video w-full max-w-[520px] rounded-xl bg-ink object-contain shadow-sm" aria-label={label}
      onFocus={() => setNearViewport(true)} />
  );
}
