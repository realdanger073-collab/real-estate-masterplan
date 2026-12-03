"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const concepts = ["concept-overview", "concept-park", "concept-street"];

export function BrandIntro({ name, tagline, locale = "ar" }: {
  name: string;
  tagline: string;
  locale?: "ar" | "en";
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [slide, setSlide] = useState(0);
  const ar = locale === "ar";

  useEffect(() => {
    const element = dialog.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("awaed-doha-intro")) return;

    } catch {
      return;
    }
    const start = window.setTimeout(() => {
      element.showModal();
      try { sessionStorage.setItem("awaed-doha-intro", "1"); } catch { /* Storage unavailable. */ }
    }, 0);
    const second = window.setTimeout(() => setSlide(1), 3200);
    const third = window.setTimeout(() => setSlide(2), 6500);
    const end = window.setTimeout(() => element.close(), 10000);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(second);
      window.clearTimeout(third);
      window.clearTimeout(end);
      element.close();
    };
  }, []);

  return (
    <dialog ref={dialog} aria-label={ar ? "مقدمة الدوحة هيلز" : "Doha Hills introduction"} className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-ink text-white">
      <div className="relative isolate grid h-full content-end px-6 pb-16 sm:px-12">
        <picture><source media="(max-width: 767px)" srcSet={`/doha-hills/${concepts[slide]}-mobile.webp`} /><source media="(max-width: 1440px)" srcSet={`/doha-hills/${concepts[slide]}-medium.webp`} /><Image key={concepts[slide]} src={`/doha-hills/${concepts[slide]}.webp`} alt="" fill unoptimized className="awaed-intro-image -z-20 object-cover" /></picture>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/65 to-ink/25" />
        <button type="button" onClick={() => dialog.current?.close()} className="absolute end-6 top-6 rounded border border-white/70 bg-ink px-5 py-3">{ar ? "تخطي المقدمة" : "Skip introduction"}</button>
        <p className="font-semibold text-brass">{name}</p>
        <p className="mt-2 text-5xl font-bold">{ar ? "الدوحة هيلز" : "Doha Hills"}</p>
        <p className="mt-2">{tagline}</p>
        <p className="mt-4 text-sm">{ar ? "تصوّرات مستقبلية توضيحية" : "Illustrative future concepts"}</p>
      </div>
    </dialog>
  );
}
