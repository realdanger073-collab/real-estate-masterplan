import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedProjects } from "@/lib/projects";
import { PublicPlan } from "@/components/PublicPlan";
import { isLocale } from "@/lib/i18n";

const projectsForRequest = cache(getPublishedProjects);

export async function generateMetadata({ params }: { params: Promise<{ locale: string; project: string }> }): Promise<Metadata> {
  const { locale, project: key } = await params;
  if (!isLocale(locale)) return {};
  const { projects } = await projectsForRequest();
  const project = projects.find((entry) => entry.key === key);
  if (!project) return {};
  const suffix = "/projects/" + key;
  const path = "/" + locale + suffix;
  return { title: project["name_" + locale as "name_ar" | "name_en"],
    alternates: { canonical: path, languages: { ar: "/ar" + suffix, en: "/en" + suffix, "x-default": "/ar" + suffix } },
    openGraph: { title: locale === "ar" ? project.name_ar : project.name_en, url: path, images: project.image_url ? [project.image_url] : [] } };
}

export default async function ProjectPage({ params }: { params: Promise<{ locale: string; project: string }> }) {
  const { locale, project: key } = await params;
  if (!isLocale(locale)) notFound();
  const { projects } = await projectsForRequest();
  const project = projects.find((item) => item.key === key);
  if (!project) notFound();
  return <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl space-y-5 px-5 py-10 sm:px-8">
    <h1 className="text-3xl font-bold">{project[`name_${locale}`]}</h1>
    {project[`location_${locale}`] && <p>{project[`location_${locale}`]}</p>}
    {project.image_url && <img src={project.image_url} alt={project[`name_${locale}`]} className="max-h-96 w-full rounded-2xl object-cover" loading="lazy" referrerPolicy="no-referrer" />}
    {project[`description_${locale}`] && <p className="whitespace-pre-line">{project[`description_${locale}`]}</p>}
    <PublicPlan locale={locale} project={key} />
  </main>;
}
