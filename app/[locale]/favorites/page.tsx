import { notFound } from "next/navigation";
import { FavoritesWorkspace } from "@/components/FavoritesWorkspace";
import { isLocale } from "@/lib/i18n";

export const metadata = { robots: { index: false, follow: true } };

export default async function FavoritesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <main id="main-content" tabIndex={-1} className="awaed-shell awaed-section min-h-[65vh]">
    <h1 className="awaed-section-title mb-6">{locale === "ar" ? "المفضلة" : "Favorites"}</h1>
    <FavoritesWorkspace locale={locale} />
  </main>;
}
