import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import Image from "next/image";
import type { Metadata } from "next";
import { BrandIntro } from "@/components/BrandIntro";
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
    <main dir="rtl" lang="ar" className="bg-white text-ink">
      <BrandIntro name="عوايد العقارية" tagline="شمال جدة" />
      <header className="relative isolate grid min-h-[66svh] content-end overflow-hidden bg-ink">
        <picture><source media="(max-width: 767px)" srcSet="/doha-hills/concept-overview-mobile.webp" /><Image src="/doha-hills/concept-overview.webp" alt="" fill priority unoptimized className="-z-20 object-cover" /></picture>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/65 to-transparent" />
        <div className="mx-auto w-full max-w-7xl space-y-5 px-6 py-12 text-white sm:py-20">
          <Image src="/awaed-logo.webp" alt="عوايد العقارية" width={55} height={70} unoptimized className="rounded bg-white p-1" />
          <h1 className="text-5xl font-bold sm:text-7xl">الدوحة هيلز</h1>
          <p className="text-brass">تصوّر مستقبلي توضيحي · شمال جدة</p>
          <div className="flex flex-wrap gap-3">
            <a href="#project-plan" className="rounded bg-brass px-5 py-3 font-bold text-ink">استكشف المخطط</a>
            <a href="#contact" className="rounded border border-white/70 px-5 py-3">سجّل اهتمامك</a>
          </div>
        </div>
      </header>
      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-14 sm:grid-cols-2">
        <div><h2 className="text-3xl font-bold">عوايد العقارية</h2><p className="mt-4 leading-8">شركة تعمل في الاستثمار والتطوير العقاري والمقاولات العامة.</p></div>
        <div><h2 className="text-3xl font-bold">عن الدوحة هيلز</h2><p className="mt-4 whitespace-pre-line leading-8">{project?.description_ar || dictionary.home.overviewText}</p></div>
      </section>
      <DohaMediaGallery locale="ar" />
      <section className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="text-3xl font-bold">مرافق تظهر في المخطط</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {["مسجد", "حضانة", "مركز تجاري"].map((name) => <li key={name} className="border border-stone p-5 font-semibold">{name}</li>)}
        </ul>
      </section>
      <ProjectLocation locale="ar" />
      <section className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="text-3xl font-bold">معالم شمال جدة</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {["برج جدة (برج الوليد)", "طريق المدينة", "مطار الملك عبدالعزيز الدولي", "واجهة أبحر"].map((landmark) => (
            <li key={landmark} className="border border-stone p-4">{landmark}</li>
          ))}
        </ul>
      </section>
      <section id="project-plan" className="mx-auto max-w-[1800px] space-y-5 px-4 py-10 sm:px-6">
        <h2 className="text-3xl font-bold">المخطط التفاعلي</h2>
        {isAwaedPreview() ? <DohaPreviewPlan locale="ar" initialPlot={initialPlot} /> : <PublicPlan locale="ar" project={DOHA_PROJECT} />}
      </section>
      <section id="contact" className="bg-ink px-6 py-12 text-white">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold">سجّل اهتمامك بالدوحة هيلز</h2>
          <CustomerRequestForm locale="ar" project={DOHA_PROJECT} />
          <h3 className="mt-8 text-xl font-bold">استفسار عن المشروع</h3>
          <div className="mt-3 rounded bg-white p-5 text-ink"><InquiryForm labels={dictionary.home.inquiryForm} locale="ar" /></div>
        </div>
      </section>
      <footer className="px-6 py-6 text-center font-semibold">عوايد العقارية · Awaed Real Estate</footer>
    </main>
  );
}
