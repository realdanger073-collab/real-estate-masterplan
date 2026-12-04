"use client";

import { PublicHero } from "./PublicHero";
import { dohaImage, futureConcept } from "@/lib/project-imagery";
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
    <>
      <PublicHero image={dohaImage(slide.file)} priority={index === 0} title={name}
        lead={location} caption={futureConcept[locale]} controls={<>
          <div className="awaed-hero-story" aria-live="polite">
            <h2 className="text-base font-semibold sm:text-lg">{slide[locale]}</h2>
            <p className="mt-1 text-sm text-white/90">{ar ? slide.copyAr : slide.copyEn}</p>
          </div>
          <div role="group" aria-label={ar ? "تصفّح التصوّرات" : "Browse concepts"} className="flex flex-wrap justify-center gap-2">
            {slides.map((item, position) => (
              <button key={item.file} type="button" aria-label={item[locale]} aria-pressed={position === index} onClick={() => setIndex(position)} className={`size-11 rounded-full border text-sm font-semibold ${position === index ? "border-[#F7CE1C] bg-[#F7CE1C] text-[#042A46]" : "border-white/70 bg-[#042A46]/60 text-white"}`}>
                {position + 1}
              </button>
            ))}
          </div>
        </>}>
        <a href="#project-plan" className="awaed-button awaed-button-gold">{ar ? "استكشف المخطط" : "Explore the plan"}</a>
        <a href="#contact" className="awaed-button awaed-button-glass">{ar ? "سجّل اهتمامك" : "Register your interest"}</a>
      </PublicHero>
      <section className="awaed-shell awaed-section awaed-editorial-intro">
        <Link href={`/${locale}/projects`} className="awaed-button awaed-button-outline">{ar ? "مشاريع عوايد العقارية" : "Awaed Real Estate projects"}</Link>
        {description && <p className="mt-5 max-w-prose whitespace-pre-line leading-8">{description}</p>}
      </section>
    </>
  );
}
