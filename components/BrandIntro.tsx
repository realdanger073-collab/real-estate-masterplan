"use client";

import { useEffect, useState } from "react";

export function BrandIntro({ name, tagline }: { name: string; tagline: string }) {
  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const fade = window.setTimeout(() => setVisible(false), 1550);
    const remove = window.setTimeout(() => setMounted(false), 2350);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(remove);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      aria-hidden="true"
      className={`brand-intro fixed inset-0 z-[100] grid place-items-center bg-[#102c2a] transition-opacity duration-700 ease-out ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div className={`brand-intro-mark flex flex-col items-center text-center text-white transition-all duration-1000 ease-[cubic-bezier(.2,.75,.25,1)] ${visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-5 scale-[.97] opacity-0"}`}>
        <span className="mb-5 grid size-16 place-items-center rounded-full border border-[#c6a66b]/50 bg-white/[.04] text-3xl font-semibold text-[#d8bd8c] shadow-[0_0_55px_rgba(198,166,107,.12)]">ع</span>
        <span className="text-4xl font-bold tracking-wide sm:text-5xl">{name}</span>
        <span className="mt-3 text-sm tracking-[.12em] text-white/60">{tagline}</span>
        <span className="mt-8 h-px w-16 origin-center bg-[#c6a66b]/80" />
      </div>
    </div>
  );
}
