"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";

export default function LuxuryHero({ locale, primary, secondary }: { locale: Locale; primary: string; secondary: string }) {
  const ar = locale === "ar";
  const slides = [
    {
      image: "/doha-hills/site-overview.webp",
      title: ar ? "الدوحة هيلز من عوايد" : "Doha Hills by Awaed",
      label: ar ? "لقطة جوية للموقع · جدة" : "AERIAL SITE FOOTAGE · JEDDAH",
      detail: ar ? "اكتشف مخطط الأراضي والمرافق في شمال جدة." : "Discover the land masterplan and planned amenities in North Jeddah.",
    },
    {
      image: "/doha-hills-plan-cover.webp",
      title: ar ? "اكتشف مخطط الدوحة هيلز" : "Explore the Doha Hills masterplan",
      label: ar ? "الأراضي والمخطط" : "LAND & MASTERPLAN",
      detail: ar ? "استعرض توزيع القطع والطرق والمرافق الموضحة بالمخطط." : "Explore the plots, roads and amenities shown on the plan.",
    },
    {
      image: "/doha-hills/concept-overview.webp",
      title: ar ? "تصوّر مستقبلي للدوحة هيلز" : "A vision for Doha Hills",
      label: ar ? "تصوّر مستقبلي توضيحي" : "ILLUSTRATIVE CONCEPT",
      detail: ar ? "مشهد تصوّري للأحياء والمساحات العامة." : "A conceptual view of the neighbourhoods and public spaces.",
    },
  ];
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const slideCount = slides.length;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!preference.matches);
    const stopForReducedMotion = () => {
      if (preference.matches) setPlaying(false);
    };
    preference.addEventListener("change", stopForReducedMotion);
    return () => preference.removeEventListener("change", stopForReducedMotion);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % slideCount), 9000);
    return () => window.clearTimeout(timer);
  }, [index, playing, slideCount]);

  useEffect(() => {
    if (playing && index === 0) video.current?.play().catch(() => {});
    else video.current?.pause();
  }, [playing, index]);

  const slide = slides[index];

  return (
    <section aria-roledescription={ar ? "عرض شرائح" : "carousel"} aria-label={ar ? "عرض المشروع" : "Project showcase"} className="relative isolate min-h-[calc(100svh-88px)] overflow-hidden bg-[#042A46] text-white">
      <Image src={slide.image} alt="" fill unoptimized priority={index === 0} sizes="100vw" className="-z-20 object-cover" />
      {index === 0 && playing && !videoFailed && (
        <video ref={video} src="/doha-hills/site-clip.mp4" poster={slides[0].image} muted playsInline preload="none" onError={() => setVideoFailed(true)} className="absolute inset-0 -z-10 h-full w-full object-cover" aria-hidden="true" />
      )}
      <div className="absolute inset-0 -z-[5] bg-gradient-to-t from-[#031F35]/95 via-[#042A46]/55 to-[#042A46]/20" />
      <div className="mx-auto flex min-h-[calc(100svh-88px)] max-w-[1440px] flex-col justify-end px-7 pb-16 pt-28 sm:px-12 lg:px-20">
        <div className="max-w-5xl" aria-live={playing ? "off" : "polite"}>
          <p className="mb-5 text-xs font-semibold tracking-[.2em] text-[#F7CE1C]">{slide.label}</p>
          <h1 className="text-4xl font-light leading-tight sm:text-7xl lg:text-8xl">{slide.title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-8">{slide.detail}</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/${locale}/projects/doha-hills`} className="bg-white px-8 py-4 text-sm font-semibold text-[#042A46]">{primary}</Link>
          <Link href={`/${locale}#contact`} className="border border-white px-8 py-4 text-sm font-semibold">{secondary}</Link>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4" role="group" aria-label={ar ? "التحكم بالعرض" : "Slideshow controls"}>
          <button type="button" onClick={() => setPlaying((current) => !current)} className="min-h-11 border border-white/50 px-4 text-sm">
            {playing ? (ar ? "إيقاف العرض" : "Pause slideshow") : (ar ? "تشغيل العرض" : "Play slideshow")}
          </button>
          {slides.map((item, position) => (
            <button key={item.image} type="button" aria-label={item.title} aria-pressed={position === index} onClick={() => { setIndex(position); setPlaying(false); }} className={`h-11 min-w-12 border-b-2 text-sm ${position === index ? "border-[#F7CE1C]" : "border-white/40"}`}>
              {String(position + 1).padStart(2, "0")}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
