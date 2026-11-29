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
      <section className="home-hero-enter relative overflow-hidden bg-[#102c2a] text-white">
        <div className="pointer-events-none absolute -left-32 -top-40 h-[34rem] w-[34rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -left-16 -top-24 h-[26rem] w-[26rem] rounded-full border border-white/10" />
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-16 lg:px-12 lg:py-24">
          <div className="relative z-10">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wide text-[#d9c49a]"><span className="size-2 rounded-full bg-[#c6a66b]" />{dict.brand.name}</p>
            <h1 className="max-w-2xl text-4xl font-bold leading-[1.35] tracking-tight sm:text-5xl lg:text-[3.65rem]">{t.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/70 sm:text-lg">{t.heroText}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={`/${locale}/masterplan`} className="rounded-full bg-[#c6a66b] px-7 py-3.5 text-sm font-bold text-[#102c2a] shadow-lg shadow-black/10 transition hover:bg-[#d8bd8c]">{t.ctaPrimary}</Link>
              <Link href={`/${locale}#contact`} className="rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">{t.ctaSecondary}</Link>
            </div>
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-3 border-t border-white/15 pt-6">
              <div><p className="text-sm font-bold text-[#d9c49a]">{ar ? "توزيع الأراضي" : "Land plots"}</p><p className="mt-1 text-xs text-white/55">{ar ? "مخطط واضح" : "Planned layout"}</p></div>
              <div className="border-x border-white/15 px-4"><p className="text-sm font-bold text-[#d9c49a]">{ar ? "مرافق خدمية" : "Amenities"}</p><p className="mt-1 text-xs text-white/55">{ar ? "ضمن المخطط" : "On the plan"}</p></div>
              <div className="px-2"><p className="text-sm font-bold text-[#d9c49a]">{ar ? "استفسارات" : "Inquiries"}</p><p className="mt-1 text-xs text-white/55">{ar ? "تواصل مباشر" : "Direct contact"}</p></div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] border border-white/10" />
            <div className="relative overflow-hidden rounded-[1.6rem] border border-white/15 bg-[#f5f5ef] p-2 shadow-2xl shadow-black/30 sm:p-3">
              <div className="flex items-center justify-between px-3 py-3 text-[#183b36]">
                <div><p className="text-xs font-bold">{ar ? "المخطط الجوي لعوائد" : "Awaed aerial masterplan"}</p><p className="mt-1 text-[10px] text-[#61736b]">{ar ? "الصورة الأصلية للمخطط" : "Original masterplan image"}</p></div>
                <span className="rounded-full bg-[#e8eee7] px-3 py-1 text-[10px] font-semibold">{ar ? "عرض المخطط" : "Masterplan"}</span>
              </div>
              <Link href={`/${locale}/masterplan`} className="group block overflow-hidden rounded-xl border border-[#dce4dc] bg-white">
                <Image src="/awaed-masterplan.jpg..JPG" alt={ar ? "الصورة الجوية للمخطط العقاري" : "Aerial image of the real estate masterplan"} width={1408} height={1056} priority className="h-auto w-full transition duration-500 group-hover:scale-[1.015]" sizes="(max-width: 1024px) 100vw, 55vw" />
              </Link>
              <div className="flex items-center justify-between px-3 py-3 text-[10px] text-[#60736b]"><span>{ar ? "المسجد · الحضانة · المركز التجاري" : "Mosque · Nursery · Commercial center"}</span><span className="font-semibold">{ar ? "عرض التفاصيل ←" : "View details →"}</span></div>
            </div>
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
          <div className="rounded-3xl bg-white p-7 shadow-sm sm:p-9"><h3 className="text-xl font-bold">{ar ? "بيانات الموقع" : "Site information"}</h3><dl className="mt-5 divide-y divide-[#e7ece6] border-y border-[#e7ece6]">{(ar ? [["المدينة","جدة"],["المساحة الإجمالية","442,172.86 م²"],["الموقع","بالقرب من المطار وطريق المدينة"],["المرافق الظاهرة","مسجد · حضانة · مركز تجاري"]] : [["City","Jeddah"],["Total area","442,172.86 m²"],["Location","Near airport and Madinah Road"],["Shown amenities","Mosque · Nursery · Commercial center"]]).map(([label,value]) => <div key={label} className="flex items-center justify-between gap-4 py-4 text-sm"><dt className="text-[#71817b]">{label}</dt><dd className="text-end font-semibold text-[#173d38]">{value}</dd></div>)}</dl><p className="mt-4 text-xs leading-6 text-[#71817b]">{ar ? "المساحة والموقع وفق ملف المشروع المرسل، وتبقى بيانات القطع والتسليم خاضعة للاعتماد." : "Area and location are taken from the supplied project file; parcel and handover details remain subject to confirmation."}</p></div>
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
