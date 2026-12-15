import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { companyOffice } from "@/lib/company-identity";
import { projectImages } from "@/lib/project-imagery";
import { normalizeSalesPhone, primarySalesPhone } from "@/lib/sales-contacts";
import { approvedLandingParameters } from "@/lib/website-analytics";

const description = "الدوحة هيلز في حي قباء شمال جدة. استكشف المخطط التفاعلي وسجّل اهتمامك لدى عوايد العقارية.";
const concept = projectImages["doha-hills"];
const conceptSizes = "(min-width: 1600px) 800px, (min-width: 1024px) 51vw, calc(100vw - 40px)";

export const metadata: Metadata = {
  title: "الدوحة هيلز",
  description,
  alternates: { canonical: "https://awaedreal.sa/doha_pdf" },
  robots: { index: false, follow: true },
  openGraph: {
    title: "الدوحة هيلز | عوايد العقارية",
    description,
    images: [new URL(concept.src, "https://awaedreal.sa")],
    locale: "ar_SA",
  },
};

export default async function DohaPdfPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const attribution = approvedLandingParameters(await searchParams).toString();
  const dohaHref = attribution ? `/doha?${attribution}` : "/doha";
  return (
    <div lang="ar" dir="rtl" className="awaed-public min-h-screen bg-ink text-white">
      <main className="awaed-shell grid items-center gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(20rem,0.85fr)_minmax(0,1.15fr)] lg:gap-14 lg:py-20">
        <div>
          <Image src="/doha-pdf/doha-hills-mark-web.webp" alt="" width={240} height={206} unoptimized className="mb-5 h-auto w-24 sm:w-28" />
          <h1 className="awaed-display !text-white">الدوحة هيلز</h1>
          <p className="mt-2 text-lg leading-relaxed text-white/85">حي قباء، شمال جدة</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm leading-7 text-white/85">
            <span>71 قطعة سكنية</span>
            <span>نظام البناء: ٤ أدوار وملحق، و٦ أدوار وملحق للقطع المحددة على الواجهة</span>
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`${dohaHref}#project-plan`} className="awaed-button awaed-button-gold min-h-11">استكشف المخطط</a>
            <a href={`${dohaHref}#contact`} className="awaed-button awaed-button-glass min-h-11">سجّل اهتمامك</a>
          </div>
          <nav aria-label="روابط مشروع الدوحة هيلز" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/20 pt-3 text-sm text-white/90">
            <a href={dohaHref} className="inline-flex min-h-11 items-center underline underline-offset-4">تفاصيل المشروع</a>
            <a href={companyOffice.mapUrl} className="inline-flex min-h-11 items-center underline underline-offset-4">موقع المشروع</a>
            <a href={`https://wa.me/${normalizeSalesPhone(primarySalesPhone)}`} className="inline-flex min-h-11 items-center underline underline-offset-4">واتساب عوايد</a>
          </nav>
        </div>
        <figure className="overflow-hidden rounded-2xl border border-white/20">
          <picture>
            <source media="(max-width: 480px)" type="image/avif" srcSet={concept.mobileAvifCandidates} sizes={conceptSizes} />
            <source type="image/avif" srcSet={concept.avifCandidates} sizes={conceptSizes} />
            <img src={concept.src} srcSet={concept.candidates} sizes={conceptSizes} width={1600} height={1076} fetchPriority="high" className="aspect-[4/3] h-auto w-full object-cover sm:aspect-[3/2] lg:aspect-[4/3]" alt="تصوّر معماري جوي للدوحة هيلز" />
          </picture>
          <figcaption className="border-t border-white/15 px-4 py-3 text-sm leading-6 text-white/90">
            صورة توضيحية للتصميم المعماري المقترح.
          </figcaption>
        </figure>
      </main>
      <footer className="border-t border-white/20">
        <div className="awaed-shell flex flex-wrap items-center gap-x-6 gap-y-2 py-4 text-sm text-white/85">
          <Link prefetch={false} className="py-2 font-semibold hover:text-brass" href="/ar">عوايد العقارية</Link>
          <Link prefetch={false} className="py-2 underline underline-offset-4 hover:text-brass" href="/ar/legal/privacy">سياسة الخصوصية</Link>
          <div id="awaed-privacy-controls" className="grid gap-2" />
        </div>
      </footer>
    </div>
  );
}
