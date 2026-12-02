import Image from "next/image";
import type { ReactNode } from "react";

export const adminAuthInputClass = "mt-1 w-full rounded-xl border border-[#C9D7E1] px-3 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass";
export const adminAuthButtonClass = "w-full rounded-xl bg-ink px-4 py-3 font-semibold text-white transition-colors hover:bg-sea";

export function AdminAuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md items-center px-5 py-12">
      <section className="w-full rounded-3xl border border-[#DCE5EB] bg-white p-7 shadow-[0_18px_55px_rgba(4,42,70,0.10)]">
        <Image src="/awaed-logo.webp" alt="شعار عوايد العقارية" width={550} height={699} className="mx-auto mb-5 h-[82px] w-auto object-contain" unoptimized priority />
        <h1 className="text-center text-2xl font-bold text-ink">{title}</h1>
        {children}
      </section>
    </main>
  );
}
