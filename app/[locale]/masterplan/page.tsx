import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MasterplanViewer } from "@/components/MasterplanViewer";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.masterplan.title,
    description: dict.masterplan.intro,
    alternates: { canonical: `/${locale}/masterplan` },
    openGraph: { title: dict.masterplan.title, description: dict.masterplan.intro },
  };
}

export default async function MasterplanPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-bold sm:text-4xl">{dict.masterplan.title}</h1>
      <p className="mt-2 text-ink-soft">{dict.masterplan.intro}</p>
      <p className="mt-1 text-sm text-ink-soft">{dict.demo.note}</p>
      <div className="mt-8">
        <MasterplanViewer locale={locale} dict={dict} />
      </div>
    </main>
  );
}
