import { LabPageHeading } from "@/components/design-lab/LabEditorial";
import { notFound } from "next/navigation";
import { FavoritesWorkspace } from "@/components/FavoritesWorkspace";
import { isLocale } from "@/lib/i18n";

export const metadata = { robots: { index: false, follow: true } };

export default async function FavoritesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <main id="main-content" tabIndex={-1} className="lab-interior lab-favorites-page" data-lab-page="favorites">
    <LabPageHeading locale={locale} title={locale==="ar"?"المفضلة والمقارنة":"Favorites & comparison"} lead={locale==="ar"?"احتفظ بالعقارات التي تهمك وقارن بينها.":"Save and compare properties that interest you."}/>
    <div className="lab-interior-shell"><FavoritesWorkspace locale={locale} /></div>
  </main>;
}
