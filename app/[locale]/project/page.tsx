import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.project.title,
    description: dict.project.intro,
    alternates: { canonical: `/${locale}/project` },
    openGraph: { title: dict.project.title, description: dict.project.intro },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const t = dict.project;

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="bg-ink text-paper">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
          <p className="text-sm font-semibold tracking-wide text-paper/65">{dict.brand.name}</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">{t.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/75">{t.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/${locale}#contact`} className="rounded-full bg-white px-6 py-3 font-semibold text-ink transition hover:bg-stone">
              {t.contactCta}
            </Link>
            <Link href={`/${locale}/masterplan`} className="rounded-full border border-white/35 px-6 py-3 font-semibold text-white transition hover:bg-white/10">
              {dict.home.ctaPrimary}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-3xl border border-ink/10 bg-white p-6 sm:p-9">
          <h2 className="text-2xl font-bold">{t.aboutTitle}</h2>
          <p className="mt-4 leading-8 text-ink-soft">{t.aboutText}</p>
        </article>
        <aside className="rounded-3xl bg-stone/60 p-6 sm:p-9">
          <h2 className="text-2xl font-bold">{t.factsTitle}</h2>
          <dl className="mt-5 divide-y divide-ink/10 border-y border-ink/10">
            {dict.home.facts.map((fact) => (
              <div key={fact.label} className="flex items-center justify-between gap-4 py-4">
                <dt className="text-ink-soft">{fact.label}</dt>
                <dd className="text-end font-semibold">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="rounded-3xl border border-ink/10 p-7 sm:p-10">
          <h2 className="text-2xl font-bold">{t.contactTitle}</h2>
          <p className="mt-3 text-ink-soft">{t.contactText}</p>
          <Link href={`/${locale}#contact`} className="mt-6 inline-flex rounded-full bg-sea px-6 py-3 font-semibold text-white transition hover:bg-sea-deep">
            {t.contactCta}
          </Link>
        </div>
      </section>
    </main>
  );
}
