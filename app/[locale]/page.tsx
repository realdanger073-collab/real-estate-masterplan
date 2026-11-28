import Link from "next/link";
import { submitInquiry } from "@/app/actions/inquiries";
import { notFound } from "next/navigation";
import { DemoBadge } from "@/components/DemoBadge";
import { PlotMap } from "@/components/PlotMap";
import { StatusChip } from "@/components/StatusChip";
import { countByStatus, plots, type PlotStatus } from "@/data/demo-plots";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";

const STATUSES: PlotStatus[] = ["available", "reserved", "sold"];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const t = dict.home;
  const counts = countByStatus(plots);
  const nf = new Intl.NumberFormat(locale);

  return (
    <main>
      {/* Hero: the masterplan itself is the first thing visitors see */}
      <section className="relative overflow-hidden border-b border-ink/10 bg-gradient-to-br from-stone/70 via-paper to-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:py-20">
        <div>
          <p className="mb-4 inline-flex rounded-full border border-sea/20 bg-white px-4 py-2 text-sm font-semibold text-sea">{dict.brand.name}</p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">{t.heroTitle}</h1>
          <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink-soft">{t.heroText}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/masterplan`}
              className="rounded-full bg-sea px-7 py-3 font-semibold text-white transition-colors hover:bg-sea-deep"
            >
              {t.ctaPrimary}
            </Link>
            <Link
              href={`/${locale}/project`}
              className="rounded-full border border-ink/30 px-7 py-3 font-semibold transition-colors hover:bg-stone"
            >
              {t.ctaProject}
            </Link>
            <Link
              href={`/${locale}#contact` }
              className="rounded-full border border-ink/30 px-7 py-3 font-semibold transition-colors hover:bg-stone"
            >
              {t.ctaSecondary}
            </Link>
          </div>
        </div>

        <figure>
          <div className="rounded-3xl border border-ink/10 bg-white p-2 shadow-xl shadow-ink/5 sm:p-3">
            <PlotMap plots={plots} statusLabels={dict.status} ariaLabel={t.mapCaption} />
          </div>
          <figcaption className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            <DemoBadge label={dict.demo.badge} /> {t.mapCaption}
          </figcaption>
        </figure>
        </div>
      </section>

      {/* Overview + facts (all placeholders) */}
      <section className="mx-auto grid max-w-6xl gap-6 px-5 py-16 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-7 shadow-sm sm:p-9">
          <h2 className="text-2xl font-bold">{t.overviewTitle}</h2>
          <p className="mt-4 max-w-prose leading-relaxed text-ink-soft">{t.overviewText}</p>
        </div>
        <div className="rounded-3xl border border-ink/10 p-7 sm:p-9">
          <h2 className="text-2xl font-bold">{t.factsTitle}</h2>
          <dl className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
            {t.facts.map((f) => (
              <div key={f.label} className="flex items-center justify-between py-3">
                <dt className="text-ink-soft">{f.label}</dt>
                <dd className="font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Availability counts, computed from demo data */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold">{t.availabilityTitle}</h2>
          <DemoBadge label={dict.demo.badge} />
        </div>
        <p className="mt-2 text-ink-soft">{t.availabilityText}</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {STATUSES.map((s) => (
            <li key={s} className="rounded-2xl border border-ink/10 bg-white p-5">
              <StatusChip status={s} label={dict.status[s]} />
              <p className="mt-3 text-3xl font-bold">
                {nf.format(counts[s])} <span className="text-base font-medium text-ink-soft">{t.plotsSuffix}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Contact placeholder */}
      <section id="contact" className="mx-auto max-w-6xl scroll-mt-28 px-5 py-12">
        <div className="rounded-3xl bg-ink px-6 py-10 text-paper sm:px-12">
          <h2 className="text-2xl font-bold">{t.contactTitle}</h2>
          <p className="mt-3 max-w-prose leading-relaxed text-paper/80">{t.contactText}</p>
          <div className="mt-8 max-w-2xl rounded-2xl bg-white p-5 text-ink sm:p-7">
            <h3 className="text-lg font-bold">{t.inquiryForm.title}</h3>
            <form action={submitInquiry} className="mt-5 grid gap-4 sm:grid-cols-2">
              <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <label className="text-sm font-medium">{t.inquiryForm.name}
                <input name="name" required minLength={2} maxLength={120} autoComplete="name" className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2.5" />
              </label>
              <label className="text-sm font-medium">{t.inquiryForm.email}
                <input name="email" type="email" required maxLength={254} autoComplete="email" dir="ltr" className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2.5" />
              </label>
              <label className="text-sm font-medium sm:col-span-2">{t.inquiryForm.phone}
                <input name="phone" type="tel" maxLength={40} autoComplete="tel" dir="ltr" className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2.5" />
              </label>
              <label className="text-sm font-medium sm:col-span-2">{t.inquiryForm.message}
                <textarea name="message" required minLength={5} maxLength={5000} rows={4} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2.5" />
              </label>
              <p className="text-xs text-ink-soft sm:col-span-2">{t.inquiryForm.privacy}</p>
              <button className="rounded-xl bg-sea px-5 py-3 font-semibold text-white hover:bg-sea-deep sm:col-span-2">{t.inquiryForm.submit}</button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
