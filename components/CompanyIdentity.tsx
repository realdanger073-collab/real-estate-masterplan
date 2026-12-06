import { companyIdentity } from "@/lib/company-identity";
import type { Locale } from "@/lib/i18n";

export function CompanyIdentity({ locale, showFields = true }: { locale: Locale; showFields?: boolean }) {
  const ar = locale === "ar";
  const identity = companyIdentity[locale];
  return <>
    <section id="company-direction" className="awaed-shell awaed-section">
      <div className="grid gap-px bg-[#DCE5EB] md:grid-cols-2">
        {[[ar ? "رؤيتنا" : "Our vision", identity.vision],[ar ? "رسالتنا" : "Our mission", identity.mission]].map(([title,copy]) =>
          <article key={title} className="awaed-reveal bg-white p-7 sm:p-10">
            <span aria-hidden="true" className="mb-5 block h-1 w-10 bg-[#CDAF73]" />
            <h2 className="text-2xl font-bold text-[#042A46]">{title}</h2>
            <p className="mt-4 max-w-prose leading-8 text-[#456074]">{copy}</p>
          </article>)}
      </div>
    </section>
    <section id="company-values" className="bg-[#042A46] text-white">
      <div className="awaed-shell awaed-section">
        <h2 className="awaed-section-title awaed-reveal">{ar ? "قيمنا" : "Our values"}</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {identity.values.map(value => <article key={value} className="awaed-reveal border-t border-[#CDAF73] pt-5"><h3 className="text-lg font-semibold leading-8">{value}</h3></article>)}
        </div>
      </div>
    </section>
    {showFields && <CompanyFields locale={locale} />}
  </>;
}

export function CompanyFields({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  return <section id="company-fields" className="awaed-shell awaed-section">
    <h2 className="awaed-section-title awaed-reveal">{ar ? "مجالات عملنا" : "Our areas of expertise"}</h2>
    <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {companyIdentity[locale].fields.map(field => <article key={field} className="awaed-reveal flex items-start gap-3 border border-[#E8EEF2] bg-white p-6">
        <span aria-hidden="true" className="mt-2 size-2 shrink-0 bg-[#CDAF73]" />
        <h3 className="font-semibold leading-8 text-[#042A46]">{field}</h3>
      </article>)}
    </div>
  </section>;
}
