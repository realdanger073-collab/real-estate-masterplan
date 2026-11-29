import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/InquiryForm";
import { BrandIntro } from "@/components/BrandIntro";
import { CompanyServices, ProjectLocation } from "@/components/CompanyServices";
import { HomeHighlights } from "@/components/HomeHighlights";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.home;
  const ar = locale === "ar";
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: dict.brand.name,
    description: dict.meta.description,
    inLanguage: locale,
  };

  return (
    <main id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <BrandIntro name={dict.brand.name} tagline={dict.brand.tagline} />
      <section className="home-hero-enter relative isolate min-h-[560px] overflow-hidden bg-[#102c2a] text-white sm:min-h-[650px]">
        <Image
          src="/awaed-masterplan.jpg..JPG"
          alt={ar ? "المخطط العقاري لعوائد من الأعلى" : "Aerial view of the Awaed real estate masterplan"}
          fill
          priority
          sizes="100vw"
          className="absolute inset-0 -z-20 object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-l from-[#0b2422]/85 via-[#102c2a]/55 to-[#102c2a]/20" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#102c2a]/80 to-transparent" />
        <div className="mx-auto flex min-h-[560px] max-w-[1440px] flex-col justify-end px-5 pb-14 pt-28 sm:min-h-[650px] sm:px-8 sm:pb-20 lg:px-12">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-[.2em] text-[#e0c48d]">
            <span className="h-px w-8 bg-[#c6a66b]" />
            {ar ? "مشروع الدوحة هيلز · جدة" : "DOHA HILLS · JEDDAH"}
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-[1.35] tracking-tight sm:text-5xl lg:text-7xl">
            {ar ? "الدوحة هيلز من عوائد" : "Doha Hills by Awaed"}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-white/85 sm:text-lg">
            {ar ? "وجهتك لاكتشاف الأراضي في مشروع الدوحة هيلز. استعرض المخطط وتعرّف على المرافق، وتواصل مع فريق عوائد للاستفسار عن القطع." : "Explore the Doha Hills land masterplan, discover its amenities and contact Awaed to enquire about plots."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/${locale}/masterplan`} className="rounded-full bg-[#c6a66b] px-7 py-3.5 text-sm font-bold text-[#102c2a] shadow-lg transition hover:bg-[#d8bd8c]">{t.ctaPrimary}</Link>
            <Link href={`/${locale}#contact`} className="rounded-full border border-white/50 bg-black/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10">{t.ctaSecondary}</Link>
          </div>
          <div className="mt-12 flex items-center gap-4 text-xs text-white/75">
            <span className="h-px w-12 bg-[#c6a66b]" />
            {ar ? "تخطيط واضح · مرافق متكاملة · تواصل مباشر" : "Clear planning · Integrated amenities · Direct contact"}
          </div>
        </div>
      </section>

      <section className="bg-[#202321] text-white">
        <div className="mx-auto grid max-w-[1280px] gap-6 px-5 py-14 sm:px-8 lg:grid-cols-[.35fr_1fr] lg:gap-16 lg:px-12 lg:py-20">
          <p className="text-xs font-bold tracking-[.2em] text-[#c6a66b]">{ar ? "مشروعنا المميز" : "FEATURED PROJECT"}</p>
          <div>
            <h2 className="text-3xl font-bold leading-relaxed sm:text-4xl">{ar ? "الدوحة هيلز.. مشروع الأراضي من عوائد" : "Doha Hills — Awaed’s land project"}</h2>
            <p className="mt-5 max-w-3xl text-sm leading-8 text-white/65 sm:text-base">
              {ar ? "تعرّف على توزيع الأراضي والطرق الداخلية والمرافق الموضحة في مخطط الدوحة هيلز. بيانات القطع والأسعار والتوفر تُعرض بعد اعتمادها من فريق المشروع." : "Explore the land layout, internal roads and facilities shown in the Doha Hills plan. Plot details, prices and availability will be displayed once verified by the project team."}
            </p>
            <Link href={`/${locale}/project`} className="mt-7 inline-flex items-center gap-3 text-sm font-bold text-[#d9bd8a] transition hover:text-white">
              {t.ctaProject}<span aria-hidden="true">←</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#9a7b48]">{ar ? "مرافق المخطط" : "MASTERPLAN AMENITIES"}</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{ar ? "تخطيط يجمع الأراضي والخدمات" : "Land and amenities in one plan"}</h2><p className="mt-3 max-w-2xl leading-8 text-[#62736e]">{ar ? "يظهر في المخطط مسجد وحضانة ومركز تجاري، إلى جانب قطع الأراضي والطرق الداخلية." : "The source plan identifies a mosque, nursery and commercial center alongside land parcels and internal roads."}</p></div>
          <Link href={`/${locale}/masterplan`} className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#173d38] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#24564e]">{t.ctaPrimary}</Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Amenity title={ar ? "المسجد" : "Mosque"} detail={ar ? "مرفق ديني محدد في المخطط" : "Religious facility marked on the plan"} color="#8ab36c" />
          <Amenity title={ar ? "الحضانة" : "Nursery"} detail={ar ? "مرفق تعليمي محدد في المخطط" : "Educational facility marked on the plan"} color="#d88ab6" />
          <Amenity title={ar ? "المركز التجاري" : "Commercial center"} detail={ar ? "منطقة تجارية محددة في المخطط" : "Commercial zone marked on the plan"} color="#637b96" />
        </div>
      </section>

      <HomeHighlights locale={locale} />
      <CompanyServices locale={locale} />
      <ProjectLocation locale={locale} />

      <section className="border-y border-[#e3e8e2] bg-[#eef2ed]">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:px-12 lg:py-20">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#9a7b48]">{ar ? "عن المخطط" : "ABOUT THE MASTERPLAN"}</p><h2 className="mt-3 text-3xl font-bold">{t.overviewTitle}</h2><p className="mt-5 max-w-xl leading-8 text-[#60736b]">{t.overviewText}</p><Link href={`/${locale}/project`} className="mt-7 inline-flex rounded-full border border-[#173d38]/30 px-6 py-3 text-sm font-bold text-[#173d38] hover:bg-white">{t.ctaProject}</Link></div>
          <div className="rounded-3xl bg-white p-7 shadow-sm sm:p-9"><h3 className="text-xl font-bold">{ar ? "بيانات الموقع" : "Site information"}</h3><dl className="mt-5 divide-y divide-[#e7ece6] border-y border-[#e7ece6]">{(ar ? [["المدينة","شمال جدة"],["الموقع","شمال مدينة جدة وفق الإعلان المرفق"],["المرافق الظاهرة","مسجد · حضانة · مركز تجاري"],["الاستفسار عن القطع","تواصل مع فريق المبيعات"]] : [["City","North Jeddah"],["Location","North Jeddah, as stated in the supplied flyer"],["Shown amenities","Mosque · Nursery · Commercial center"],["Plot enquiries","Contact the sales team"]]).map(([label,value]) => <div key={label} className="flex items-center justify-between gap-4 py-4 text-sm"><dt className="text-[#71817b]">{label}</dt><dd className="text-end font-semibold text-[#173d38]">{value}</dd></div>)}</dl><p className="mt-4 text-xs leading-6 text-[#71817b]">{ar ? "الموقع والمرافق وفق الإعلان والمخطط المرفقين. تفاصيل القطع والأسعار والتوفر تُعتمد من فريق المشروع." : "Location and facilities are based on the supplied flyer and plan. Plot details, prices and availability remain subject to project-team confirmation."}</p></div>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-[1280px] scroll-mt-28 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid gap-10 rounded-[2rem] bg-[#102c2a] p-6 text-white sm:p-10 lg:grid-cols-[.8fr_1.2fr] lg:p-14">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#d2b783]">{ar ? "تواصل معنا" : "GET IN TOUCH"}</p><h2 className="mt-4 text-3xl font-bold">{t.contactTitle}</h2><p className="mt-4 leading-8 text-white/65">{t.contactText}</p></div>
          <div className="rounded-2xl bg-white p-5 text-[#173d38] sm:p-8"><h3 className="text-lg font-bold">{t.inquiryForm.title}</h3><InquiryForm labels={t.inquiryForm} locale={locale} /></div>
        </div>
      </section>
    </main>
  );
}

function Amenity({ title, detail, color }: { title: string; detail: string; color: string }) {
  return <div className="flex items-start gap-4 rounded-2xl border border-[#e1e8df] bg-white p-5 shadow-sm"><span className="mt-1 size-3 shrink-0 rounded-sm" style={{ backgroundColor: color }} /><div><h3 className="font-bold text-[#173d38]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#71817b]">{detail}</p></div></div>;
}
