"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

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
      className={`brand-intro fixed inset-0 z-[100] grid place-items-center bg-[#042A46] transition-opacity duration-700 ease-out ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div className={`brand-intro-mark flex flex-col items-center text-center text-white transition-all duration-1000 ease-[cubic-bezier(.2,.75,.25,1)] ${visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-5 scale-[.97] opacity-0"}`}>
        <Image src="/Awaed-logo2.png" alt="" width={2158} height={2578} unoptimized className="mb-5 h-[90px] w-auto rounded-md bg-white p-1 object-contain" />
        <span className="text-4xl font-bold tracking-wide sm:text-5xl">{name}</span>
        <span className="mt-3 text-sm tracking-[.12em] text-white/60">{tagline}</span>
        <span className="mt-8 h-px w-16 origin-center bg-[#F7CE1C]/80" />
      </div>
    </div>
  );
}
