import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import { RiwaProjects } from "@/components/RiwaProjects";
import Image from "next/image";

import LuxuryHero from "@/components/LuxuryHero";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/InquiryForm";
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
    <main id="main-content" tabIndex={-1} className="awaed-home-flow">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <LuxuryHero locale={locale} primary={t.ctaPrimary} secondary={t.ctaSecondary} />
      <section id="projects" className="awaed-intro-band">
        <div className="awaed-reveal awaed-shell grid items-center gap-6 lg:grid-cols-[1fr_1.1fr]">
          <h2>{ar ? "الاستثمار والتطوير العقاري" : "Real estate investment and development"}</h2>
          <div>
            <p>{ar ? "تعرّف على مشاريع عوايد وخدماتها، من تطوير الأراضي إلى دراسة فرص الشراكة." : "Explore Awaed’s projects and services, from land development to partnership opportunities."}</p>
            <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              <Link className="awaed-text-link" href={`/${locale}/projects`}>{ar ? "استكشف مشاريعنا" : "Explore our projects"}</Link>
              <a className="awaed-text-link" href="#services">{ar ? "تعرّف على خدماتنا" : "Explore our services"}</a>
            </p>
          </div>
        </div>
      </section>

      <section className="awaed-project-feature awaed-home-warm px-6 py-16 text-ink sm:px-12 lg:py-24">
        <div className="awaed-reveal mx-auto grid max-w-[1600px] items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <figure className="relative aspect-[4/3] overflow-hidden rounded-xl bg-ink shadow-lg">
            <picture><source media="(max-width: 767px)" srcSet="/doha-hills/concept-overview-mobile.webp" /><source media="(max-width: 1440px)" srcSet="/doha-hills/concept-overview-medium.webp" /><Image src="/doha-hills/concept-overview.webp" alt={ar ? "تصوّر جوي لأحياء الدوحة هيلز ومرافقها" : "Aerial concept of Doha Hills neighbourhoods and amenities"} fill unoptimized className="object-cover" /></picture>
            <figcaption className="absolute bottom-0 start-0 bg-white px-6 py-4 text-xs font-semibold tracking-widest">{ar ? "تصوّر مستقبلي · شمال جدة" : "FUTURE CONCEPT · NORTH JEDDAH"}</figcaption>
          </figure>
          <div>
            <p className="text-xs font-semibold tracking-[.2em] text-[#8A6B16]">{ar ? "مشروعنا المميز" : "FEATURED PROJECT"}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.5vw,4.25rem)] font-light leading-tight">{ar ? "الدوحة هيلز" : "Doha Hills"}</h2>
            <p className="mt-6 max-w-xl leading-8 text-[#456074]">{ar ? "في شمال جدة، تبدأ حكاية مستقبلك. اكتشف أراضي الدوحة هيلز، حيث تلتقي الفرصة برؤيتك لحياة أجمل." : "Your future begins in North Jeddah. Discover land at Doha Hills, where opportunity meets your vision for a better life."}</p>
            <Link href={ar ? "/doha" : "/en/projects/doha-hills"} className="awaed-button awaed-button-navy mt-8">{t.ctaProject}<span aria-hidden="true">{ar ? "←" : "→"}</span></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1600px] gap-px bg-[#DCE5EB] sm:grid-cols-3" aria-label={ar ? "استكشف عوايد العقارية" : "Explore Awaed Real Estate"}>
        {[["masterplan", ar ? "المخطط التفاعلي" : "Interactive masterplan", ar ? "استكشف القطع وتفاصيلها" : "Explore plots and details"], ["services", ar ? "خدماتنا العقارية" : "Real estate services", ar ? "اكتشف فرص الاستثمار والتطوير" : "Discover investment and development opportunities"], ["#contact", ar ? "تواصل مع المبيعات" : "Contact sales", ar ? "أرسل استفسارك" : "Send an enquiry"]].map(([path,title,detail]) => <Link key={path} href={`/${locale}${path.startsWith("#") ? path : "/"+path}`} className="awaed-reveal awaed-quick-link group flex items-center justify-between gap-4 bg-white p-6 sm:p-8"><div><h2 className="mt-2 text-xl font-semibold">{title}</h2><p className="mt-2 text-sm text-[#456074]">{detail}</p></div><span aria-hidden="true" className="text-2xl text-[#8A6B16]">{ar ? "←" : "→"}</span></Link>)}
      </section>
      <div className="awaed-home-warm awaed-reveal">
        <RiwaProjects locale={locale} />
      </div>

      <section className="awaed-reveal mx-auto max-w-[1600px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#A98500]">{ar ? "مرافق المخطط" : "MASTERPLAN AMENITIES"}</p><h2 className="mt-3 text-3xl font-light tracking-tight sm:text-4xl">{ar ? "تخطيط يجمع الأراضي والخدمات" : "Land and amenities in one plan"}</h2><p className="mt-3 max-w-2xl leading-8 text-[#456074]">{ar ? "يظهر في المخطط مسجد وحضانة ومركز تجاري، إلى جانب قطع الأراضي والطرق الداخلية." : "The source plan identifies a mosque, nursery and commercial center alongside land parcels and internal roads."}</p></div>
          <Link href={`/${locale}/masterplan`} className="awaed-button awaed-button-navy shrink-0">{t.ctaPrimary}</Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Amenity title={ar ? "المسجد" : "Mosque"} detail={ar ? "مرفق ديني محدد في المخطط" : "Religious facility marked on the plan"} color="#8ab36c" />
          <Amenity title={ar ? "الحضانة" : "Nursery"} detail={ar ? "مرفق تعليمي محدد في المخطط" : "Educational facility marked on the plan"} color="#d88ab6" />
          <Amenity title={ar ? "المركز التجاري" : "Commercial center"} detail={ar ? "منطقة تجارية محددة في المخطط" : "Commercial zone marked on the plan"} color="#637b96" />
        </div>
      </section>

      <section className="awaed-reveal mx-auto max-w-[1600px] px-5 py-12 sm:px-8 lg:px-12"><div className="flex flex-wrap items-center justify-between gap-5 rounded-none border border-[#E8EEF2] bg-[#F6F8FA] p-7 sm:p-10"><div><h2 className="text-2xl font-bold text-[#042A46]">{ar ? "استكشف مشاريع عوايد العقارية" : "Explore Awaed Real Estate projects"}</h2><p className="mt-2 text-[#456074]">{ar ? "المشاريع الحالية والقادمة والسابقة في مكان واحد." : "Current, upcoming and past projects in one place."}</p></div><Link href={`/${locale}/projects`} className="rounded-none bg-[#042A46] px-6 py-3 font-bold text-white">{ar ? "جميع المشاريع" : "All projects"}</Link></div></section>
      <HomeHighlights locale={locale} />
      <div className="[content-visibility:auto] [contain-intrinsic-block-size:auto_480px]">
        <CompanyServices locale={locale} />
      </div>
      <div className="[content-visibility:auto] [contain-intrinsic-block-size:auto_390px]">
        <ProjectLocation locale={locale} />
      </div>

      <section className="awaed-home-warm border-y border-[#F6F8FA]">
        <div className="awaed-reveal mx-auto grid max-w-[1600px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:px-12 lg:py-20">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#A98500]">{ar ? "عن المخطط" : "ABOUT THE MASTERPLAN"}</p><h2 className="mt-3 text-3xl font-light">{t.overviewTitle}</h2><p className="mt-5 max-w-xl leading-8 text-[#456074]">{t.overviewText}</p><Link href={ar ? "/doha" : "/en/projects/doha-hills"} className="mt-7 inline-flex rounded-none border border-[#174D70]/30 px-6 py-3 text-sm font-bold text-[#174D70] hover:bg-white">{t.ctaProject}</Link></div>
          <div className="rounded-none bg-white p-7 shadow-sm sm:p-9"><h3 className="text-xl font-bold">{ar ? "بيانات الموقع" : "Site information"}</h3><dl className="mt-5 divide-y divide-[#E8EEF2] border-y border-[#E8EEF2]">{(ar ? [["المدينة","شمال جدة"],["الموقع","شمال مدينة جدة وفق الإعلان المرفق"],["المرافق الظاهرة","مسجد · حضانة · مركز تجاري"],["الاستفسار عن القطع","تواصل مع فريق المبيعات"]] : [["City","North Jeddah"],["Location","North Jeddah, as stated in the supplied flyer"],["Shown amenities","Mosque · Nursery · Commercial center"],["Plot enquiries","Contact the sales team"]]).map(([label,value]) => <div key={label} className="flex items-center justify-between gap-4 py-4 text-sm"><dt className="text-[#456074]">{label}</dt><dd className="text-end font-semibold text-[#174D70]">{value}</dd></div>)}</dl><p className="mt-4 text-xs leading-6 text-[#456074]">{ar ? "الموقع والمرافق وفق الإعلان والمخطط المرفقين. تفاصيل القطع والأسعار والتوفر تُعتمد من فريق المشروع." : "Location and facilities are based on the supplied flyer and plan. Plot details, prices and availability remain subject to project-team confirmation."}</p></div>
        </div>
      </section>

      <section id="partnerships" className="awaed-reveal mx-auto max-w-5xl px-5 py-14 text-ink sm:px-8">
        <h2 className="text-3xl font-bold">{ar ? "أرضك… فرصتنا" : "Develop or market your land with us"}</h2>
        <p className="mt-3">{ar ? "إذا كنت تملك أرضًا خامًا وترغب في تطويرها أو تسويقها، تواصل مع عوايد العقارية لدراسة الشراكة." : "If you own undeveloped land, contact Awaed Real Estate to discuss development or marketing."}</p>
        <CustomerRequestForm locale={locale} />
      </section>

      <section id="contact" className="mx-auto max-w-[1600px] scroll-mt-28 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="awaed-reveal grid gap-10 rounded-2xl bg-[#042A46] p-6 text-white sm:p-10 lg:grid-cols-[.8fr_1.2fr] lg:p-14">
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
