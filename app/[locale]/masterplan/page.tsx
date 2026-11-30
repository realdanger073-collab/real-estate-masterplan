import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MasterplanViewer } from "@/components/MasterplanViewer";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return { title: dict.masterplan.title, description: dict.masterplan.intro, alternates: { canonical: `/${locale}/masterplan` }, openGraph: { title: dict.masterplan.title, description: dict.masterplan.intro } };
}

export default async function MasterplanPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F6F8FA]">
      <section className="bg-[#042A46] px-5 py-9 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-xs font-bold tracking-[.18em] text-[#F7CE1C]">{dict.brand.name}</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div><h1 className="text-3xl font-bold sm:text-4xl">{dict.masterplan.title}</h1><p className="mt-2 max-w-2xl text-sm leading-7 text-white/65">{dict.masterplan.intro}</p></div>
            <span className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs text-white/75">{dict.demo.badge}</span>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-4 py-7 sm:px-8 lg:px-12 lg:py-10"><MasterplanViewer locale={locale} dict={dict} /></section>
    </main>
  );
}
