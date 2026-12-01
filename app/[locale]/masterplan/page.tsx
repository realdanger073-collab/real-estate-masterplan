import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isAwaedPreview } from "@/lib/preview-site";
import { DohaPreviewPlan } from "@/components/DohaPreviewPlan";
import { PublicPlan } from "@/components/PublicPlan";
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
  const intro = locale === "ar" ? "ابحث في القطع المنشورة واستعرض حدودها وتفاصيلها المعتمدة." : "Search published parcels and explore their approved boundaries and details.";
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F6F8FA]">
      <section className="awaed-editorial-banner bg-[#042A46] px-5 py-9 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-xs font-bold tracking-[.18em] text-[#F7CE1C]">{dict.brand.name}</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div><h1 className="text-4xl font-light sm:text-6xl">{dict.masterplan.title}</h1><p className="mt-2 max-w-2xl text-sm leading-7 text-white/90">{intro}</p></div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-4 py-7 sm:px-8 lg:px-12 lg:py-10">{isAwaedPreview() ? <DohaPreviewPlan locale={locale} /> : <PublicPlan locale={locale} />}</section>
    </main>
  );
}
