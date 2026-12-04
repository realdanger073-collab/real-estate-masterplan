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
    <section aria-roledescription={ar ? "عرض شرائح" : "carousel"} aria-label={ar ? "عرض المشروع" : "Project showcase"} className="awaed-home-hero relative isolate overflow-hidden bg-ink text-white">
      <picture><source media="(max-width: 767px)" srcSet={slide.image.replace(".webp", "-mobile.webp")} /><source media="(max-width: 1440px)" srcSet={slide.image.replace(".webp", "-medium.webp")} /><Image key={slide.image} src={slide.image} alt="" fill unoptimized loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} sizes="100vw" className="awaed-slide-image -z-20 object-cover" /></picture>
      <div className="awaed-hero-scrim absolute inset-0 -z-10" />
      <div className="awaed-shell awaed-hero-content flex flex-col justify-end">
        <div className="max-w-3xl home-hero-enter">
          <p className="awaed-hero-kicker">{ar ? "شمال جدة" : "North Jeddah"}</p>
          <h1 className="awaed-display">{ar ? "عوايد العقارية" : "Awaed Real Estate"}</h1>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-white/90 sm:text-xl">{ar ? "الاستثمار والتطوير العقاري" : "Real estate investment and development"}</p>
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={`/${locale}/masterplan`} className="awaed-button awaed-button-gold">{primary}<span aria-hidden="true">{ar ? "←" : "→"}</span></Link>
          <Link href={`/${locale}#contact`} className="awaed-button awaed-button-glass">{secondary}</Link>
        </div>
        <div className="awaed-hero-caption" aria-live={playing ? "off" : "polite"}>
          <p className="text-xs font-semibold text-brass">{slide.label}</p>
          <h2 className="mt-1 text-lg font-semibold sm:text-xl">{slide.title}</h2>
          <p className="mt-1 text-sm text-white/85">{slide.detail}</p>
        </div>
        <button type="button" aria-controls="awaed-hero-video" className="mt-2 min-h-11 self-start text-sm font-semibold underline underline-offset-4" aria-expanded={showVideo} onClick={() => { setShowVideo(!showVideo); setPlaying(false); }}>
          {showVideo ? (ar ? "إخفاء اللقطات الجوية" : "Hide aerial video") : (ar ? "شاهد اللقطات الجوية للموقع" : "Watch aerial site video")}
        </button>
        {showVideo && <video id="awaed-hero-video" src="/doha-hills/site-clip.mp4" poster="/doha-hills/site-overview-medium.webp" controls playsInline preload="none" aria-label={ar ? "لقطات جوية للموقع" : "Aerial site video"} className="mt-4 aspect-video w-full max-w-[520px] rounded-lg bg-black object-contain" />}
        <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label={ar ? "التحكم بالعرض" : "Slideshow controls"}>
          <button type="button" onClick={() => setPlaying((current) => !current)} className="awaed-button awaed-button-glass min-h-11 px-4 text-xs">
            {playing ? (ar ? "إيقاف العرض" : "Pause slideshow") : (ar ? "تشغيل العرض" : "Play slideshow")}
          </button>
          {slides.map((item, position) => (
            <button key={item.image} type="button" aria-label={item.title} aria-pressed={position === index} onClick={() => { setIndex(position); setPlaying(false); }} className={`h-11 min-w-11 border-b-2 text-xs tabular-nums ${position === index ? "border-[#F7CE1C]" : "border-white/40"}`}>
              {String(position + 1).padStart(2, "0")}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
