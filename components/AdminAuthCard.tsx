import Image from "next/image";
import type { ReactNode } from "react";

export const adminAuthInputClass = "mt-1 min-h-11 w-full rounded-sm border border-[#C9D7E1] px-3 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
export const adminAuthButtonClass = "min-h-11 w-full rounded-sm bg-ink px-4 py-2.5 font-semibold text-white transition-colors hover:bg-sea focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function AdminAuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-7 sm:px-5 sm:py-12">
      <section className="w-full rounded-sm border border-[#DCE5EB] border-t-2 border-t-brass bg-white p-5 sm:p-7">
        <Image src="/awaed-logo.webp" alt="شعار عوايد العقارية" width={550} height={699} className="mx-auto mb-4 h-[68px] w-auto object-contain sm:h-[82px]" unoptimized priority />
        <h1 className="text-center text-[clamp(1.25rem,4vw,1.5rem)] leading-snug font-semibold text-ink">{title}</h1>
        {children}
      </section>
    </main>
  );
}
