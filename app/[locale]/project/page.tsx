import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getPublishedProjects } from "@/lib/projects";
import { DOHA_PROJECT } from "@/lib/parcel-plan";
import { isLocale } from "@/lib/i18n";

export const metadata = { robots: { index: false, follow: true } };

export default async function LegacyProjectPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { projects } = await getPublishedProjects();
  if (projects.some((project) => project.key === DOHA_PROJECT)) redirect(`/${locale}/projects/${DOHA_PROJECT}`);
  redirect(`/${locale}/projects`);
  return <main id="main-content" tabIndex={-1} className="awaed-shell awaed-section min-h-[65vh]">
    <h1 className="mb-5 text-3xl font-bold">{locale === "ar" ? "مشاريع عوايد العقارية" : "Awaed Real Estate projects"}</h1>
    <Link className="underline" href={`/${locale}/projects`}>{locale === "ar" ? "استعرض المشاريع المنشورة" : "Browse published projects"}</Link>
  </main>;
}
