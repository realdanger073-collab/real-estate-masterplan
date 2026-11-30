import { notFound } from "next/navigation";
import { FavoritesWorkspace } from "@/components/FavoritesWorkspace";
import { isLocale } from "@/lib/i18n";

export const metadata = { robots: { index: false, follow: true } };

export default async function FavoritesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <main id="main-content" tabIndex={-1} className="mx-auto min-h-[65vh] max-w-7xl px-5 py-10 sm:px-8">
    <h1 className="mb-6 text-3xl font-bold text-ink">{locale === "ar" ? "المفضلة" : "Favorites"}</h1>
    <FavoritesWorkspace locale={locale} />
  </main>;
}
