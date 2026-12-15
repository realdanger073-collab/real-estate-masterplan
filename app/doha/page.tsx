import { dohaAlternates } from "@/lib/canonical-navigation";
import { Suspense } from "react";
import { companyOffice } from "@/lib/company-identity";
import { ProjectGallery } from "@/components/ProjectGallery";
import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import Image from "next/image";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Footer } from "@/components/Footer";
import { ProjectNavigation } from "@/components/ProjectNavigation";
import { DohaMediaGallery } from "@/components/DohaMediaGallery";
import { PublicHero } from "@/components/PublicHero";
import { getProjectHeroImages, projectImages } from "@/lib/project-imagery";
import { DohaPreviewPlan } from "@/components/DohaPreviewPlan";
import { PublicPlan } from "@/components/PublicPlan";
import { ProjectLocation } from "@/components/CompanyServices";
import { getDictionary } from "@/lib/dictionaries";
import { getPublishedProjects } from "@/lib/projects";
import { DOHA_PROJECT } from "@/lib/parcel-plan";
import { isAwaedPublicPlanEnabled } from "@/lib/preview-site";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "الدوحة هيلز",
  description: "استكشف مشروع الدوحة هيلز شمال جدة ومخططه التفاعلي لدى عوايد العقارية.",
  metadataBase: new URL(getSiteUrl()),
  alternates: dohaAlternates("ar"),
  openGraph: { images: [new URL("/doha-hills/concept-overview.webp", getSiteUrl())] },
};

export default async function DohaPage({ searchParams }: { searchParams: Promise<{ plot?: string }> }) {
  const { plot } = await searchParams;
  const initialPlot = typeof plot === "string" && /^(?:[1-9]|[1-6][0-9]|7[01])$/.test(plot) ? plot : undefined;
  const dictionary = getDictionary("ar");

  return (
    <div className="awaed-public" dir="rtl" lang="ar">
      <a href="#main-content" className="sr-only z-50 bg-white px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:start-4 focus:top-4">تجاوز إلى المحتوى</a>
      <Header locale="ar" dict={dictionary} />
      <ScrollReveal />
      <main id="main-content" tabIndex={-1} className="awaed-doha-page lab-project-page signature02-doha bg-white text-ink" data-lab-page="doha">
      <PublicHero images={getProjectHeroImages("doha-hills")} title="الدوحة هيلز" lead="حي قباء – شمال جدة">
        <a href="#project-plan" className="awaed-button awaed-button-gold">استكشف المخطط</a>
        <a href="#contact" className="awaed-button awaed-button-glass">سجّل اهتمامك</a>
        <a href={companyOffice.mapUrl} target="_blank" rel="noopener noreferrer" className="awaed-button awaed-button-glass">موقع المخطط والاتجاهات</a>
      </PublicHero>
      <ProjectNavigation locale="ar" />
      <section id="project-plan" className="mx-auto max-w-[1920px] space-y-5 px-4 py-10 sm:px-6">
        <h2 className="text-3xl font-bold">المخطط التفاعلي</h2>
        <Suspense fallback={<div className="h-[calc(100dvh-5rem)] min-h-96 bg-[#F7F3E9] p-4" role="status">جارٍ تحميل المخطط…</div>}>
          {isAwaedPublicPlanEnabled() ? <DohaPreviewPlan locale="ar" initialPlot={initialPlot} /> : <PublicPlan locale="ar" project={DOHA_PROJECT} />}
        </Suspense>
      </section>
      <section id="overview" className="lab-project-overview">
        <div><p className="lab-page-kicker"><span />عن المشروع</p><h2>الدوحة هيلز</h2></div>
        <Suspense fallback={<p className="lab-overview-text whitespace-pre-line">{dictionary.home.overviewText}</p>}>
          <DohaOverview fallback={dictionary.home.overviewText} />
        </Suspense>
      </section>
      <div id="project-gallery" className="signature02-gallery"><DohaMediaGallery locale="ar" /><ProjectGallery locale="ar" project="doha" projectName="الدوحة هيلز" /></div>
      <section className="mx-auto max-w-[1600px] px-6 py-10">
        <h2 className="text-3xl font-bold">مرافق المشروع المخططة</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {["مسجد", "حضانة", "مركز تجاري"].map((name) => <li key={name} className="border border-stone p-5 font-semibold">{name}</li>)}
        </ul>
      </section>
      <ProjectLocation locale="ar" />
      <section className="signature02-landmarks mx-auto max-w-[1600px] px-4 py-10 sm:px-6 [content-visibility:auto] [contain-intrinsic-block-size:auto_760px]">
        <h2 className="mb-5 text-3xl font-bold">معالم شمال جدة</h2>
        <div className="relative isolate overflow-hidden rounded-2xl bg-[#071c32] text-white">
          <Image src="/doha-hills/site-overview.webp" alt="" fill unoptimized loading="lazy" decoding="async" className="-z-20 object-cover opacity-35" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#071c32]/95 via-[#071c32]/40 to-[#071c32]" />
          <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-12 sm:py-16">
            <div className="relative grid grid-cols-2 gap-x-4 gap-y-8 pb-16 text-center sm:grid-cols-5 sm:gap-x-3">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" stroke="#d7b66d" strokeWidth=".35">
                <path d="M25 15 Q25 60 50 100 M75 15 Q75 60 50 100 M25 55 Q25 80 50 100 M75 55 Q75 80 50 100 M25 80 Q40 90 50 100 M25 80 Q35 95 50 100" />
              </svg>
              {[{name:"كورنيش أبحر",minutes:21},{name:"مجمع الملك عبدالله الطبي",minutes:24},{name:"برج جدة",minutes:25},{name:"مطار الملك عبدالعزيز الدولي",minutes:25},{name:"ملعب الإنماء",minutes:10}].map((landmark, index) => (
                <div key={landmark.name} data-scroll-reveal className="relative z-10 flex flex-col items-center gap-2">
                  <div className="relative h-32 w-full overflow-hidden sm:h-40" style={{maskImage:"linear-gradient(black 65%, transparent)"}}>{<Image src={"/doha-hills/landmarks/"+["obhur","hospital","tower","airport","stadium"][index]+".webp"} alt={landmark.name} fill unoptimized loading="lazy" decoding="async" className="object-cover" />}</div>
                  <span className="px-1 py-1 text-sm font-semibold leading-6 sm:text-lg">{landmark.name}<span className="block tabular-nums text-[#e6c77e]">{landmark.minutes} دقيقة</span></span>
                </div>
              ))}
            </div>
            <div className="relative mx-auto max-w-3xl overflow-hidden rounded-xl border border-[#d7b66d]/60 shadow-2xl">
              <picture>
                <source media="(max-width: 480px)" type="image/avif" srcSet={projectImages["doha-hills"].mobileAvifCandidates} sizes="90vw" />
                <source type="image/avif" srcSet={projectImages["doha-hills"].avifCandidates} sizes="(min-width: 850px) 768px, 90vw" />
                <Image src="/doha-hills/concept-overview.webp" alt="تصور مستقبلي للدوحة هيلز" width={1600} height={1076} unoptimized loading="lazy" decoding="async" fetchPriority="low" className="h-auto w-full" />
              </picture>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071c32] to-transparent px-4 pb-4 pt-12 text-center"><p className="text-xl font-bold sm:text-3xl">الدوحة هيلز</p></div>
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-soft">أوقات الوصول تقريبية.</p>
      </section>
      <section id="contact" className="bg-ink px-6 py-12 text-white">
        <div className="lab-contact-frame">
          <div><h2>سجّل اهتمامك بالدوحة هيلز</h2><p className="mt-3 leading-7 text-ink-soft">تواصل مع فريق المبيعات لمعرفة تفاصيل المشروع.</p></div>
          <CustomerRequestForm locale="ar" project={DOHA_PROJECT} />
        </div>
      </section>
      </main>
      <Footer locale="ar" dict={dictionary} />
    </div>
  );
}

async function DohaOverview({ fallback }: { fallback: string }) {
  const { projects } = await getPublishedProjects();
  const project = projects.find(({ key }) => key === DOHA_PROJECT);
  return <p className="lab-overview-text whitespace-pre-line">{project?.description_ar || fallback}<br/><strong>نظام البناء أربعة أدوار وملحق</strong></p>;
}
