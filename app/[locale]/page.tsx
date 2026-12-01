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
      <section className="home-hero-enter relative isolate min-h-[calc(100svh-88px)] overflow-hidden bg-[#042A46] text-white">
        <Image
          src="/awaed-masterplan.jpg..JPG"
          alt={ar ? "المخطط العقاري لعوايد من الأعلى" : "Aerial view of the Awaed real estate masterplan"}
          fill
          priority
          sizes="100vw"
          className="absolute inset-0 -z-20 object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#031F35]/90 via-[#042A46]/30 to-[#042A46]/10" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#042A46]/80 to-transparent" />
        <div className="mx-auto flex min-h-[calc(100svh-88px)] max-w-[1440px] flex-col items-start justify-end px-7 pb-16 pt-24 text-start sm:px-12 sm:pb-24 lg:px-20">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-[.2em] text-[#F7CE1C]">
            <span className="h-px w-8 bg-[#F7CE1C]" />
            {ar ? "مشروع الدوحة هيلز · جدة" : "DOHA HILLS · JEDDAH"}
          </p>
          <h1 className="max-w-5xl text-5xl font-light leading-[1.2] tracking-tight sm:text-7xl lg:text-8xl">
            {ar ? "الدوحة هيلز من عوايد" : "Doha Hills by Awaed"}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-white/85 sm:text-lg">
            {ar ? "وجهتك لاكتشاف الأراضي في مشروع الدوحة هيلز. استعرض المخطط وتعرّف على المرافق، وتواصل مع فريق عوايد للاستفسار عن القطع." : "Explore the Doha Hills land masterplan, discover its amenities and contact Awaed to enquire about plots."}
          </p>
          <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href={`/${locale}/projects/doha-hills`} className="border border-white bg-white px-9 py-4 text-center text-sm font-semibold text-[#042A46] transition hover:bg-[#F7CE1C]">{t.ctaPrimary}</Link>
            <Link href={`/${locale}#contact`} className="border border-white/80 bg-transparent px-9 py-4 text-center text-sm font-semibold text-white transition hover:bg-white/10">{t.ctaSecondary}</Link>
          </div>
          <div className="mt-12 flex items-center gap-4 text-xs text-white/75">
            <span className="h-px w-12 bg-[#F7CE1C]" />
            {ar ? "تخطيط واضح · مرافق موضحة بالمخطط · تواصل مباشر" : "Clear planning · Planned amenities · Direct contact"}
          </div>
        </div>
      </section>

      <section className="bg-[#F5F2ED] px-6 py-16 text-[#042A46] sm:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-[4/3] overflow-hidden bg-[#042A46]">
            <Image src="/awaed-masterplan.jpg..JPG" alt={ar ? "مخطط الدوحة هيلز" : "Doha Hills masterplan"} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            <span className="absolute bottom-0 start-0 bg-white px-6 py-4 text-xs font-semibold tracking-widest">{ar ? "شمال جدة" : "NORTH JEDDAH"}</span>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[.2em] text-[#8A6B16]">{ar ? "مشروعنا المميز" : "FEATURED PROJECT"}</p>
            <h2 className="mt-5 text-4xl font-light leading-tight sm:text-6xl">{ar ? "الدوحة هيلز" : "Doha Hills"}</h2>
            <p className="mt-6 max-w-xl leading-8 text-[#456074]">{ar ? "تعرّف على توزيع الأراضي والطرق الداخلية والمرافق الموضحة في مخطط الدوحة هيلز. بيانات القطع والأسعار والتوفر تُعرض بعد اعتمادها من فريق المشروع." : "Explore the land layout, internal roads and facilities shown in the Doha Hills plan. Plot details, prices and availability will be displayed once verified by the project team."}</p>
            <Link href={`/${locale}/projects/doha-hills`} className="mt-8 inline-flex items-center gap-6 border border-[#042A46] px-8 py-4 text-sm font-semibold transition hover:bg-[#042A46] hover:text-white">{t.ctaProject}<span aria-hidden="true">{ar ? "←" : "→"}</span></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#A98500]">{ar ? "مرافق المخطط" : "MASTERPLAN AMENITIES"}</p><h2 className="mt-3 text-3xl font-light tracking-tight sm:text-4xl">{ar ? "تخطيط يجمع الأراضي والخدمات" : "Land and amenities in one plan"}</h2><p className="mt-3 max-w-2xl leading-8 text-[#456074]">{ar ? "يظهر في المخطط مسجد وحضانة ومركز تجاري، إلى جانب قطع الأراضي والطرق الداخلية." : "The source plan identifies a mosque, nursery and commercial center alongside land parcels and internal roads."}</p></div>
          <Link href={`/${locale}/projects/doha-hills`} className="inline-flex shrink-0 items-center justify-center rounded-none bg-[#174D70] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#174D70]">{t.ctaPrimary}</Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Amenity title={ar ? "المسجد" : "Mosque"} detail={ar ? "مرفق ديني محدد في المخطط" : "Religious facility marked on the plan"} color="#8ab36c" />
          <Amenity title={ar ? "الحضانة" : "Nursery"} detail={ar ? "مرفق تعليمي محدد في المخطط" : "Educational facility marked on the plan"} color="#d88ab6" />
          <Amenity title={ar ? "المركز التجاري" : "Commercial center"} detail={ar ? "منطقة تجارية محددة في المخطط" : "Commercial zone marked on the plan"} color="#637b96" />
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 lg:px-12"><div className="flex flex-wrap items-center justify-between gap-5 rounded-none border border-[#E8EEF2] bg-[#F6F8FA] p-7 sm:p-10"><div><h2 className="text-2xl font-bold text-[#042A46]">{ar ? "استكشف مشاريع عوايد" : "Explore Awaed projects"}</h2><p className="mt-2 text-[#456074]">{ar ? "المشاريع الحالية والقادمة والسابقة في مكان واحد." : "Current, upcoming and past projects in one place."}</p></div><Link href={`/${locale}/projects`} className="rounded-none bg-[#042A46] px-6 py-3 font-bold text-white">{ar ? "جميع المشاريع" : "All projects"}</Link></div></section>
      <HomeHighlights locale={locale} />
      <CompanyServices locale={locale} />
      <ProjectLocation locale={locale} />

      <section className="border-y border-[#F6F8FA] bg-[#F6F8FA]">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:px-12 lg:py-20">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#A98500]">{ar ? "عن المخطط" : "ABOUT THE MASTERPLAN"}</p><h2 className="mt-3 text-3xl font-light">{t.overviewTitle}</h2><p className="mt-5 max-w-xl leading-8 text-[#456074]">{t.overviewText}</p><Link href={`/${locale}/projects/doha-hills`} className="mt-7 inline-flex rounded-none border border-[#174D70]/30 px-6 py-3 text-sm font-bold text-[#174D70] hover:bg-white">{t.ctaProject}</Link></div>
          <div className="rounded-none bg-white p-7 shadow-sm sm:p-9"><h3 className="text-xl font-bold">{ar ? "بيانات الموقع" : "Site information"}</h3><dl className="mt-5 divide-y divide-[#E8EEF2] border-y border-[#E8EEF2]">{(ar ? [["المدينة","شمال جدة"],["الموقع","شمال مدينة جدة وفق الإعلان المرفق"],["المرافق الظاهرة","مسجد · حضانة · مركز تجاري"],["الاستفسار عن القطع","تواصل مع فريق المبيعات"]] : [["City","North Jeddah"],["Location","North Jeddah, as stated in the supplied flyer"],["Shown amenities","Mosque · Nursery · Commercial center"],["Plot enquiries","Contact the sales team"]]).map(([label,value]) => <div key={label} className="flex items-center justify-between gap-4 py-4 text-sm"><dt className="text-[#456074]">{label}</dt><dd className="text-end font-semibold text-[#174D70]">{value}</dd></div>)}</dl><p className="mt-4 text-xs leading-6 text-[#456074]">{ar ? "الموقع والمرافق وفق الإعلان والمخطط المرفقين. تفاصيل القطع والأسعار والتوفر تُعتمد من فريق المشروع." : "Location and facilities are based on the supplied flyer and plan. Plot details, prices and availability remain subject to project-team confirmation."}</p></div>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-[1280px] scroll-mt-28 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid gap-10 rounded-none bg-[#042A46] p-6 text-white sm:p-10 lg:grid-cols-[.8fr_1.2fr] lg:p-14">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#F7CE1C]">{ar ? "تواصل معنا" : "GET IN TOUCH"}</p><h2 className="mt-4 text-3xl font-light">{t.contactTitle}</h2><p className="mt-4 leading-8 text-white/65">{t.contactText}</p></div>
          <div className="rounded-none bg-white p-5 text-[#174D70] sm:p-8"><h3 className="text-lg font-bold">{t.inquiryForm.title}</h3><InquiryForm labels={t.inquiryForm} locale={locale} /></div>
        </div>
      </section>
    </main>
  );
}

function Amenity({ title, detail, color }: { title: string; detail: string; color: string }) {
  return <div className="flex items-start gap-4 rounded-none border border-[#E8EEF2] bg-white p-5 shadow-sm"><span className="mt-1 size-3 shrink-0 rounded-sm" style={{ backgroundColor: color }} /><div><h3 className="font-bold text-[#174D70]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#456074]">{detail}</p></div></div>;
}
