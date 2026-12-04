import Link from "next/link";
import { portfolio, portfolioHref } from "@/lib/portfolio";
import type { Locale } from "@/lib/i18n";

export function RiwaProjects({ locale, includeDoha = false }: { locale: Locale; includeDoha?: boolean }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <h2 className="text-3xl font-bold text-ink">{locale === "ar" ? "مشاريع عوايد العقارية" : "Awaed Real Estate projects"}</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {portfolio.slice(includeDoha ? 0 : 1).map(project => (
          <article key={project.key} className="overflow-hidden rounded-xl border border-ink/15 bg-white">
            <img src={project.cover} alt="" loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover" />
            <div className="p-6">
              <h3 className="text-xl font-bold text-ink">{project.name[locale]}</h3>
              <p className="mt-2 text-ink-soft">{project.summary[locale]}</p>
              <Link href={portfolioHref(locale, project)} className="mt-4 inline-block font-semibold text-ink underline underline-offset-4">
                {locale === "ar" ? "تفاصيل المشروع" : "Project details"}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
