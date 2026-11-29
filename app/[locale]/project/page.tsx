import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return { title: dict.project.title, description: dict.project.intro, alternates: { canonical: `/${locale}/project` }, openGraph: { title: dict.project.title, description: dict.project.intro } };
}

export default async function ProjectPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.project;
  const ar = locale === "ar";
  const amenities = ar
    ? [{ title: "المسجد", detail: "مرفق موضح في المخطط الأصلي", color: "#8ab36c" }, { title: "الحضانة", detail: "مرفق موضح في المخطط الأصلي", color: "#d88ab6" }, { title: "المركز التجاري", detail: "منطقة تجارية موضحة في المخطط الأصلي", color: "#637b96" }]
    : [{ title: "Mosque", detail: "Facility marked on the original plan", color: "#8ab36c" }, { title: "Nursery", detail: "Facility marked on the original plan", color: "#d88ab6" }, { title: "Commercial center", detail: "Commercial area marked on the original plan", color: "#637b96" }];

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="bg-[#102c2a] text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[.9fr_1.1fr]">
          <div><p className="text-sm font-semibold tracking-wide text-[#d2b783]">{dict.brand.name}</p><h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">{t.title}</h1><p className="mt-5 max-w-2xl text-base leading-8 text-white/70">{t.intro}</p><div className="mt-8 flex flex-wrap gap-3"><Link href={`/${locale}/masterplan`} className="rounded-full bg-[#c6a66b] px-6 py-3 font-semibold text-[#102c2a] transition hover:bg-[#d8bd8c]">{dict.home.ctaPrimary}</Link><Link href={`/${locale}#contact`} className="rounded-full border border-white/35 px-6 py-3 font-semibold text-white transition hover:bg-white/10">{t.contactCta}</Link></div></div>
          <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/5 p-2"><Image src="/awaed-masterplan.jpg..JPG" alt={ar ? "المخطط الجوي لمشروع عوائد" : "Awaed project aerial masterplan"} width={1408} height={1056} className="h-auto w-full rounded-2xl" sizes="(max-width: 1024px) 100vw, 50vw" /></div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
        <div className="max-w-3xl"><p className="text-xs font-bold tracking-[.18em] text-[#9a7b48]">{ar ? "مكونات المخطط" : "MASTERPLAN FEATURES"}</p><h2 className="mt-3 text-3xl font-bold text-[#173d38]">{t.aboutTitle}</h2><p className="mt-4 leading-8 text-[#60736b]">{ar ? "يتضمن المخطط قطع أراضٍ موزعة حول شبكة من الطرق الداخلية، مع مسجد وحضانة ومركز تجاري موضحة في الصورة الجوية المرفقة." : "The plan shows land parcels arranged around internal roads, with a mosque, nursery and commercial center identified in the supplied aerial image."}</p></div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">{amenities.map((item) => <div key={item.title} className="flex items-start gap-4 rounded-2xl border border-[#e1e8df] bg-white p-5 shadow-sm"><span className="mt-1 size-3 shrink-0 rounded-sm" style={{ backgroundColor: item.color }} /><div><h3 className="font-bold text-[#173d38]">{item.title}</h3><p className="mt-2 text-sm leading-6 text-[#71817b]">{item.detail}</p></div></div>)}</div>
      </section>
      <section className="border-y border-[#e3e8e2] bg-[#eef2ed]"><div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:py-16"><div><p className="text-xs font-bold tracking-[.18em] text-[#9a7b48]">{ar ? "معلومات الموقع" : "SITE INFORMATION"}</p><h2 className="mt-3 text-2xl font-bold text-[#173d38]">{t.factsTitle}</h2><p className="mt-3 leading-7 text-[#60736b]">{ar ? "المعلومات التالية مستندة إلى الإعلان والمخطط المرفقين. تفاصيل القطع والأسعار والتوفر تُعتمد من فريق المشروع." : "The following details are based on the supplied flyer and plan. Plot information, prices and availability remain subject to confirmation by the project team."}</p><a href={`/${locale}#contact`} className="mt-6 inline-flex rounded-full bg-[#173d38] px-6 py-3 text-sm font-semibold text-white">{ar ? "تواصل لمعرفة الموقع التفصيلي" : "Contact us for the exact location"} ↗</a></div><div className="rounded-2xl bg-white p-6"><dl className="divide-y divide-[#e7ece6]">{(ar ? [["المدينة","شمال جدة"],["الموقع","شمال مدينة جدة وفق الإعلان المرفق"],["ترخيص الإعلان","6201080993"],["رخصة فال","1200049021"]] : [["City","North Jeddah"],["Location","North Jeddah, per supplied flyer"],["Ad license","6201080993"],["FAL license","1200049021"]]).map(([label,value]) => <div key={label} className="flex items-center justify-between gap-4 py-4 text-sm"><dt className="text-[#71817b]">{label}</dt><dd className="max-w-[60%] text-end font-semibold text-[#173d38]">{value}</dd></div>)}</dl></div></div></section>
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8"><div className="rounded-3xl bg-[#102c2a] p-7 text-white sm:p-10"><h2 className="text-2xl font-bold">{t.contactTitle}</h2><p className="mt-3 max-w-2xl leading-7 text-white/70">{t.contactText}</p><Link href={`/${locale}#contact`} className="mt-6 inline-flex rounded-full bg-[#c6a66b] px-6 py-3 font-semibold text-[#102c2a]">{t.contactCta}</Link></div></section>
    </main>
  );
}
