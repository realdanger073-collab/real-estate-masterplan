"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

export default function LuxuryHero({ locale, primary, secondary }: { locale: Locale; primary: string; secondary: string }) {
  const ar = locale === "ar";
  const slides = [
    {
      image: "/doha-hills/concept-overview.webp",
      title: ar ? "الدوحة هيلز" : "Doha Hills",
      label: ar ? "تصوّر مستقبلي توضيحي · جدة" : "ILLUSTRATIVE CONCEPT · JEDDAH",
      detail: ar ? "اكتشف مخطط الأراضي والمرافق في شمال جدة." : "Discover the land masterplan and planned amenities in North Jeddah.",
    },
    {
      image: "/doha-hills/concept-street.webp",
      title: ar ? "اكتشف مخطط الدوحة هيلز" : "Explore the Doha Hills masterplan",
      label: ar ? "تصوّر مستقبلي توضيحي" : "ILLUSTRATIVE CONCEPT",
      detail: ar ? "استعرض توزيع القطع والطرق والمرافق الموضحة بالمخطط." : "Explore the plots, roads and amenities shown on the plan.",
    },
    {
      image: "/doha-hills/concept-park.webp",
      title: ar ? "تصوّر مستقبلي للدوحة هيلز" : "A vision for Doha Hills",
      label: ar ? "تصوّر مستقبلي توضيحي" : "ILLUSTRATIVE CONCEPT",
      detail: ar ? "مشهد تصوّري للأحياء والمساحات العامة." : "A conceptual view of the neighbourhoods and public spaces.",
    },
  ];
  const [showVideo, setShowVideo] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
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



  const slide = slides[index];

  return (
    <section aria-roledescription={ar ? "عرض شرائح" : "carousel"} aria-label={ar ? "عرض المشروع" : "Project showcase"} className="relative isolate min-h-[clamp(480px,calc(100svh-76px),960px)] overflow-hidden bg-[#042A46] text-white">
      <picture><source media="(max-width: 767px)" srcSet={slide.image.replace(".webp", "-mobile.webp")} /><source media="(max-width: 1440px)" srcSet={slide.image.replace(".webp", "-medium.webp")} /><Image key={slide.image} src={slide.image} alt="" fill unoptimized loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} sizes="100vw" className="awaed-slide-image -z-20 object-cover" /></picture>
      <div className="absolute inset-0 -z-[5] bg-gradient-to-t from-[#031F35]/90 via-[#042A46]/45 to-[#042A46]/15" />
      <div className="mx-auto flex min-h-[clamp(480px,calc(100svh-76px),960px)] max-w-[1760px] flex-col justify-end px-7 pb-12 pt-20 sm:px-12 lg:justify-center lg:px-20">
        <div className="max-w-3xl" aria-live={playing ? "off" : "polite"}>
          <p className="mb-5 text-xs font-semibold tracking-[.2em] text-[#F7CE1C]">{slide.label}</p>
          <h2 className="text-[clamp(2rem,4.5vw,5.5rem)] font-light leading-tight">{slide.title}</h2>
          <p className="mt-5 max-w-2xl text-[clamp(1rem,1.2vw,1.375rem)] leading-relaxed">{slide.detail}</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/${locale}/masterplan`} className="bg-[#F7CE1C] px-8 py-4 text-sm font-semibold text-[#042A46] hover:bg-white">{primary}</Link>
          <Link href={`/${locale}#contact`} className="border border-white/80 bg-[#042A46]/20 px-8 py-4 text-sm font-semibold backdrop-blur-sm hover:bg-white/15">{secondary}</Link>
        </div>
        <button type="button" className="mt-5 self-start underline underline-offset-4" aria-expanded={showVideo} onClick={() => { setShowVideo(!showVideo); setPlaying(false); }}>
          {showVideo ? (ar ? "إخفاء اللقطات الجوية" : "Hide aerial video") : (ar ? "شاهد اللقطات الجوية للموقع" : "Watch aerial site video")}
        </button>
        {showVideo && <video src="/doha-hills/site-clip.mp4" poster="/doha-hills/site-overview-medium.webp" controls playsInline preload="none" aria-label={ar ? "لقطات جوية للموقع" : "Aerial site video"} className="mt-4 aspect-video w-full max-w-[520px] rounded-lg bg-black object-contain" />}
        <div className="mt-8 flex flex-wrap items-center gap-3" role="group" aria-label={ar ? "التحكم بالعرض" : "Slideshow controls"}>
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
