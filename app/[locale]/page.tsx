import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/InquiryForm";
import { PlotMap } from "@/components/PlotMap";
import { DemoBadge } from "@/components/DemoBadge";
import { countByStatus, plots } from "@/data/demo-plots";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";

export default async function HomePage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ plotId?: string }> }) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.home;
  const counts = countByStatus(plots);
  const nf = new Intl.NumberFormat(locale);
  const structuredData = { "@context": "https://schema.org", "@type": "WebSite", name: dict.brand.name, description: dict.meta.description, inLanguage: locale };

  return (
    <main id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <section className="relative overflow-hidden bg-[#102c2a] text-white">
        <div className="pointer-events-none absolute -left-32 -top-40 h-[34rem] w-[34rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -left-16 -top-24 h-[26rem] w-[26rem] rounded-full border border-white/10" />
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[.85fr_1.15fr] lg:gap-16 lg:px-12 lg:py-24">
          <div className="relative z-10">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wide text-[#d9c49a]">
              <span className="size-2 rounded-full bg-[#c6a66b]" /> {dict.brand.name}
            </p>
            <h1 className="max-w-2xl text-4xl font-bold leading-[1.35] tracking-tight sm:text-5xl lg:text-[3.65rem]">{t.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/70 sm:text-lg">{t.heroText}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={`/${locale}/masterplan`} className="rounded-full bg-[#c6a66b] px-7 py-3.5 text-sm font-bold text-[#102c2a] shadow-lg shadow-black/10 transition hover:bg-[#d8bd8c]">{t.ctaPrimary}</Link>
              <Link href={`/${locale}/project`} className="rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">{t.ctaProject}</Link>
            </div>
            <div className="mt-12 grid max-w-lg grid-cols-3 border-t border-white/15 pt-6">
              <div><p className="text-2xl font-bold tabular-nums">{nf.format(plots.length)}</p><p className="mt-1 text-xs text-white/55">{locale === "ar" ? "قطعة معروضة" : "Plots shown"}</p></div>
              <div className="border-x border-white/15 px-5"><p className="text-2xl font-bold tabular-nums text-emerald-300">{nf.format(counts.available)}</p><p className="mt-1 text-xs text-white/55">{dict.status.available}</p></div>
              <div className="px-5"><p className="text-2xl font-bold tabular-nums text-amber-200">{nf.format(counts.reserved)}</p><p className="mt-1 text-xs text-white/55">{dict.status.reserved}</p></div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] border border-white/10" />
            <div className="relative overflow-hidden rounded-[1.6rem] border border-white/15 bg-[#f5f5ef] p-2 shadow-2xl shadow-black/30 sm:p-3">
              <div className="flex items-center justify-between px-3 py-3 text-[#183b36]">
                <div><p className="text-xs font-bold">{locale === "ar" ? "استكشف المخطط" : "Explore the masterplan"}</p><p className="mt-1 text-[10px] text-[#61736b]">{locale === "ar" ? "اختر قطعة لعرض تفاصيلها" : "Select a plot to view its details"}</p></div>
                <span className="rounded-full bg-[#e8eee7] px-3 py-1 text-[10px] font-semibold">{locale === "ar" ? "خريطة تفاعلية" : "Interactive map"}</span>
              </div>
              <div className="overflow-hidden rounded-xl border border-[#dce4dc] bg-white">
                <PlotMap plots={plots} statusLabels={dict.status} ariaLabel={dict.masterplan.mapLabel} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-3 text-[10px] text-[#60736b]">
                <span>{locale === "ar" ? "متاحة · محجوزة · مباعة" : "Available · Reserved · Sold"}</span>
                <DemoBadge label={dict.demo.badge} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#9a7b48]">{locale === "ar" ? "المخطط العام" : "MASTERPLAN"}</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{locale === "ar" ? "اختر موقعك على الخريطة" : "Find your place on the map"}</h2><p className="mt-3 max-w-2xl leading-8 text-[#62736e]">{t.mapCaption}</p></div>
          <Link href={`/${locale}/masterplan`} className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#173d38] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#24564e]">{t.ctaPrimary} <span className="ms-2" aria-hidden="true">←</span></Link>
        </div>
        <div className="mt-8 rounded-3xl border border-[#dce4dc] bg-white p-2 shadow-[0_20px_60px_-40px_rgba(16,44,42,.35)] sm:p-4">
          <PlotMap plots={plots} statusLabels={dict.status} ariaLabel={dict.masterplan.mapLabel} />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#71817b]"><DemoBadge label={dict.demo.badge} /><span>{dict.demo.note}</span></div>
      </section>

      <section className="border-y border-[#e3e8e2] bg-[#eef2ed]">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:px-12 lg:py-20">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#9a7b48]">{locale === "ar" ? "عن المشروع" : "THE PROJECT"}</p><h2 className="mt-3 text-3xl font-bold">{t.overviewTitle}</h2><p className="mt-5 max-w-xl leading-8 text-[#60736b]">{t.overviewText}</p><Link href={`/${locale}/project`} className="mt-7 inline-flex rounded-full border border-[#173d38]/30 px-6 py-3 text-sm font-bold text-[#173d38] hover:bg-white">{t.ctaProject}</Link></div>
          <div className="rounded-3xl bg-white p-7 shadow-sm sm:p-9"><h3 className="text-xl font-bold">{t.factsTitle}</h3><dl className="mt-5 divide-y divide-[#e7ece6] border-y border-[#e7ece6]">{t.facts.map((fact) => <div key={fact.label} className="flex items-center justify-between gap-4 py-4 text-sm"><dt className="text-[#71817b]">{fact.label}</dt><dd className="font-semibold text-[#173d38]">{fact.value}</dd></div>)}</dl></div>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-[1280px] scroll-mt-28 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid gap-10 rounded-[2rem] bg-[#102c2a] p-6 text-white sm:p-10 lg:grid-cols-[.8fr_1.2fr] lg:p-14">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#d2b783]">{locale === "ar" ? "تواصل معنا" : "GET IN TOUCH"}</p><h2 className="mt-4 text-3xl font-bold">{t.contactTitle}</h2><p className="mt-4 leading-8 text-white/65">{t.contactText}</p></div>
          <div className="rounded-2xl bg-white p-5 text-[#173d38] sm:p-8"><h3 className="text-lg font-bold">{t.inquiryForm.title}</h3><InquiryForm labels={t.inquiryForm} plotId={query.plotId ?? ""} /></div>
        </div>
      </section>
    </main>
  );
}
