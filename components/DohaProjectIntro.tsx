"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const slides = [
  { file: "concept-overview", ar: "صورة أوسع لمستقبل الدوحة هيلز", en: "A wider view of Doha Hills", copyAr: "نظرة على الأحياء والمساحات العامة كما يتصوّرها المشروع.", copyEn: "See the neighbourhoods and public spaces envisioned for the project." },
  { file: "concept-park", ar: "المساحات العامة في قلب التصوّر", en: "Public spaces at the heart of the concept", copyAr: "مشهد تصوّري للحديقة والممرات والمرافق المحيطة بها.", copyEn: "An imagined view of the park, walkways and surrounding amenities." },
  { file: "concept-street", ar: "ملامح الحي من مستوى الشارع", en: "The neighbourhood at street level", copyAr: "تصوّر لطابع الشوارع السكنية وكيف تتصل بالمباني والمساحات المفتوحة.", copyEn: "A concept for how residential streets could connect buildings and open spaces." },
];

export function DohaProjectIntro({ locale, name, location, description }: {
  locale: "ar" | "en";
  name: string;
  location?: string;
  description?: string;
}) {
  const [index, setIndex] = useState(0);
  const ar = locale === "ar";
  const slide = slides[index];

  return (
    <header className="bg-[#042A46] text-white">
      <section aria-label={ar ? "التصوّرات المستقبلية للدوحة هيلز" : "Doha Hills future concepts"} className="relative isolate mx-auto grid min-h-[34rem] max-w-[1800px] content-end overflow-hidden sm:min-h-[40rem]">
        <picture>
          <source media="(max-width: 767px)" srcSet={`/doha-hills/${slide.file}-mobile.webp`} />
          <source media="(max-width: 1440px)" srcSet={`/doha-hills/${slide.file}-medium.webp`} />
          <Image key={slide.file} src={`/doha-hills/${slide.file}.webp`} alt="" fill unoptimized loading="eager" fetchPriority={index === 0 ? "high" : "auto"} className="awaed-slide-image -z-20 object-cover" />
        </picture>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#031F35] via-[#031F35]/65 to-[#031F35]/10" />
        <div className="mx-auto w-full max-w-7xl px-5 pb-8 pt-28 sm:px-8 sm:pb-12">
          <Link href={`/${locale}/projects`} className="text-sm font-semibold text-[#F7CE1C] underline underline-offset-4">{ar ? "مشاريع عوايد العقارية" : "Awaed Real Estate projects"}</Link>
          <h1 className="awaed-display mt-3">{name}</h1>
          {location && <p className="mt-2 text-sm text-white/90 sm:text-base">{location}</p>}
          <div className="mt-6 max-w-xl" aria-live="polite">
            <p className="text-sm font-semibold text-[#F7CE1C]">{ar ? "تصوّر مستقبلي توضيحي" : "Illustrative future concept"}</p>
            <h2 className="mt-2 text-xl font-semibold sm:text-3xl">{slide[locale]}</h2>
            <p className="mt-2 leading-relaxed text-white/90">{ar ? slide.copyAr : slide.copyEn}</p>
          </div>
          <div role="group" aria-label={ar ? "تصفّح التصوّرات" : "Browse concepts"} className="mt-5 flex flex-wrap gap-2">
            {slides.map((item, position) => (
              <button key={item.file} type="button" aria-label={item[locale]} aria-pressed={position === index} onClick={() => setIndex(position)} className={`size-11 rounded-full border text-sm font-semibold ${position === index ? "border-[#F7CE1C] bg-[#F7CE1C] text-[#042A46]" : "border-white/70 bg-[#042A46]/60 text-white"}`}>
                {position + 1}
              </button>
            ))}
          </div>
        </div>
      </section>
      {description && <p className="mx-auto max-w-7xl whitespace-pre-line px-5 pb-6 leading-8 text-white/90 sm:px-8">{description}</p>}
    </header>
  );
}
