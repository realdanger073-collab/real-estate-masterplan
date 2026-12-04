import { ProjectGallery } from "@/components/ProjectGallery";
import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import Image from "next/image";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProjectNavigation } from "@/components/ProjectNavigation";
import { DohaMediaGallery } from "@/components/DohaMediaGallery";
import { DohaPreviewPlan } from "@/components/DohaPreviewPlan";
import { PublicPlan } from "@/components/PublicPlan";
import { ProjectLocation } from "@/components/CompanyServices";
import { InquiryForm } from "@/components/InquiryForm";
import { getDictionary } from "@/lib/dictionaries";
import { getPublishedProjects } from "@/lib/projects";
import { DOHA_PROJECT } from "@/lib/parcel-plan";
import { isAwaedPreview } from "@/lib/preview-site";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "الدوحة هيلز",
  description: "استكشف مشروع الدوحة هيلز شمال جدة ومخططه التفاعلي لدى عوايد العقارية.",
  alternates: { canonical: new URL("/doha", getSiteUrl()) },
  openGraph: { images: [new URL("/doha-hills/concept-overview.webp", getSiteUrl())] },
};

export default async function DohaPage({ searchParams }: { searchParams: Promise<{ plot?: string }> }) {
  const { projects } = await getPublishedProjects();
  const project = projects.find(({ key }) => key === DOHA_PROJECT);
  const { plot } = await searchParams;
  const initialPlot = typeof plot === "string" && /^(?:[1-9]|[1-6][0-9]|7[01])$/.test(plot) ? plot : undefined;
  const dictionary = getDictionary("ar");

  return (
    <div className="awaed-public" dir="rtl" lang="ar">
      <a href="#main-content" className="sr-only z-50 bg-white px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:start-4 focus:top-4">تجاوز إلى المحتوى</a>
      <Header locale="ar" dict={dictionary} />
      <main id="main-content" tabIndex={-1} className="awaed-doha-page bg-white text-ink">
      <header className="relative isolate grid min-h-[clamp(440px,66svh,850px)] content-end overflow-hidden bg-ink">
        <picture><source media="(max-width: 767px)" srcSet="/doha-hills/concept-overview-mobile.webp" /><source media="(max-width: 1440px)" srcSet="/doha-hills/concept-overview-medium.webp" /><Image src="/doha-hills/concept-overview.webp" alt="" fill loading="eager" fetchPriority="high" unoptimized className="-z-20 object-cover" /></picture>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/65 to-transparent" />
        <div className="mx-auto w-full max-w-[1600px] space-y-5 px-6 py-12 text-white sm:py-20">
          <Image src="/awaed-logo.webp" alt="عوايد العقارية" width={55} height={70} unoptimized className="rounded bg-white p-1" />
          <h1 className="awaed-display">الدوحة هيلز</h1>
          <p className="text-brass">تصوّر مستقبلي توضيحي · شمال جدة</p>
          <div className="flex flex-wrap gap-3">
            <a href="#project-plan" className="awaed-button awaed-button-gold">استكشف المخطط</a>
            <a href="#contact" className="awaed-button awaed-button-glass">سجّل اهتمامك</a>
          </div>
        </div>
      </header>
      <ProjectNavigation locale="ar" sections={[{ id: "project-plan", label: "المخطط التفاعلي" }, { id: "contact", label: "رغبة الشراء والتواصل" }]} />
      <section className="mx-auto grid max-w-[1600px] gap-8 px-6 py-14 sm:grid-cols-2">
        <div><h2 className="text-3xl font-bold">عوايد العقارية</h2><p className="mt-4 leading-8">شركة تعمل في الاستثمار والتطوير العقاري.</p></div>
        <div><h2 className="text-3xl font-bold">عن الدوحة هيلز</h2><p className="mt-4 whitespace-pre-line leading-8">{project?.description_ar || dictionary.home.overviewText}</p></div>
      </section>
      <DohaMediaGallery locale="ar" />
      <ProjectGallery locale="ar" project="doha" />
      <section className="mx-auto max-w-[1600px] px-6 py-10">
        <h2 className="text-3xl font-bold">مرافق تظهر في المخطط</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {["مسجد", "حضانة", "مركز تجاري"].map((name) => <li key={name} className="border border-stone p-5 font-semibold">{name}</li>)}
        </ul>
      </section>
      <ProjectLocation locale="ar" />
      <section className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6">
        <h2 className="mb-5 text-3xl font-bold">معالم شمال جدة</h2>
        <div className="relative isolate overflow-hidden rounded-2xl bg-[#071c32] text-white">
          <Image src="/doha-hills/site-overview.webp" alt="" fill unoptimized className="-z-20 object-cover opacity-35" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#071c32]/95 via-[#071c32]/40 to-[#071c32]" />
          <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-12 sm:py-16">
            <div className="relative grid grid-cols-2 gap-x-4 gap-y-8 pb-16 text-center sm:grid-cols-5 sm:gap-x-3">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" stroke="#d7b66d" strokeWidth=".35">
                <path d="M25 15 Q25 60 50 100 M75 15 Q75 60 50 100 M25 55 Q25 80 50 100 M75 55 Q75 80 50 100 M25 80 Q40 90 50 100 M25 80 Q35 95 50 100" />
              </svg>
              {[{name:"كورنيش أبحر",minutes:21},{name:"مجمع الملك عبدالله الطبي",minutes:24},{name:"برج جدة",minutes:25},{name:"مطار الملك عبدالعزيز الدولي",minutes:25},{name:"ملعب الإنماء",minutes:10}].map((landmark, index) => (
                <div key={landmark.name} className="relative z-10 flex flex-col items-center gap-2">
                  <div className="relative h-32 w-full overflow-hidden sm:h-40" style={{maskImage:"linear-gradient(black 65%, transparent)"}}>{<Image src={"/doha-hills/landmarks/"+["obhur","hospital","tower","airport","stadium"][index]+".webp"} alt={landmark.name} fill unoptimized className="object-cover" />}</div>
                  <span className="px-1 py-1 text-sm font-semibold leading-6 sm:text-lg">{landmark.name}<span className="block text-[#e6c77e]">{landmark.minutes} دقيقة</span>{index === 2 && <span className="block text-xs text-white/70">تصور مستقبلي</span>}</span>
                </div>
              ))}
            </div>
            <div className="relative mx-auto max-w-3xl overflow-hidden rounded-xl border border-[#d7b66d]/60 shadow-2xl">
              <picture><source media="(max-width: 767px)" srcSet="/doha-hills/concept-overview-mobile.webp" /><source media="(max-width: 1440px)" srcSet="/doha-hills/concept-overview-medium.webp" /><Image src="/doha-hills/concept-overview.webp" alt="تصور مستقبلي للدوحة هيلز" width={1200} height={675} unoptimized className="h-auto w-full" /></picture>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071c32] to-transparent px-4 pb-4 pt-12 text-center"><p className="text-xl font-bold sm:text-3xl">الدوحة هيلز</p><p className="text-xs text-[#e6c77e]">تصور مستقبلي للمشروع</p></div>
            </div>
            <p className="mt-5 text-center text-xs text-white/70">عرض توضيحي للمعالم المحيطة، وليس خريطة جغرافية بمقياس رسم.</p>
          </div>
        </div>
      </section>
      <section id="project-plan" className="mx-auto max-w-[1920px] space-y-5 px-4 py-10 sm:px-6">
        <h2 className="text-3xl font-bold">المخطط التفاعلي</h2>
        {isAwaedPreview() ? <DohaPreviewPlan locale="ar" initialPlot={initialPlot} /> : <PublicPlan locale="ar" project={DOHA_PROJECT} />}
      </section>
      <section id="contact" className="bg-ink px-6 py-12 text-white">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold">سجّل اهتمامك بالدوحة هيلز</h2>
          <CustomerRequestForm locale="ar" project={DOHA_PROJECT} />
          <h3 className="mt-8 text-xl font-bold">استفسار عن المشروع</h3>
          <div className="mt-3 rounded bg-white p-5 text-ink"><InquiryForm labels={dictionary.home.inquiryForm} locale="ar" initialMessage="السلام عليكم، أرغب في الاستفسار عن مشروع الدوحة هيلز ومعرفة تفاصيل الأراضي المتاحة والأسعار. شكرًا لكم." /></div>
        </div>
      </section>
      </main>
      <Footer locale="ar" dict={dictionary} />
    </div>
  );
}
