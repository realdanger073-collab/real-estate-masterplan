import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getPublishedProjects } from "@/lib/projects";
import { DOHA_PROJECT } from "@/lib/parcel-plan";
import { isLocale } from "@/lib/i18n";
import { appendPublicQuery } from "@/lib/public-query";

export const metadata = { robots: { index: false, follow: true } };

export default async function LegacyProjectPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams:Promise<Record<string,string|string[]|undefined>> }) {
  const { locale } = await params;
  const query=await searchParams;
  if (!isLocale(locale)) notFound();
  const { projects } = await getPublishedProjects();
  if (projects.some((project) => project.key === DOHA_PROJECT)) redirect(appendPublicQuery(`/${locale}/projects/${DOHA_PROJECT}`,query));
  redirect(appendPublicQuery(`/${locale}/projects`,query));
  return <main id="main-content" tabIndex={-1} className="awaed-shell awaed-section min-h-[65vh]">
    <h1 className="mb-5 text-3xl font-bold">{locale === "ar" ? "مشاريع عوايد العقارية" : "Awaed Real Estate projects"}</h1>
    <Link className="underline" href={`/${locale}/projects`}>{locale === "ar" ? "استعرض المشاريع المنشورة" : "Browse published projects"}</Link>
  </main>;
}
