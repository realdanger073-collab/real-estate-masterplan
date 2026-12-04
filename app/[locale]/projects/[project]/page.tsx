import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import { ProjectGallery } from "@/components/ProjectGallery";
import { DohaMediaGallery } from "@/components/DohaMediaGallery";
import { DohaProjectIntro } from "@/components/DohaProjectIntro";
import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedProjects } from "@/lib/projects";
import Link from "next/link";
import { DOHA_PROJECT } from "@/lib/parcel-plan";
import { isAwaedPreview } from "@/lib/preview-site";
import { PublicPlan } from "@/components/PublicPlan";
import { isLocale } from "@/lib/i18n";

const projectsForRequest = cache(getPublishedProjects);

export async function generateMetadata({ params }: { params: Promise<{ locale: string; project: string }> }): Promise<Metadata> {
  const { locale, project: key } = await params;
  if (!isLocale(locale)) return {};
  const { projects } = await projectsForRequest();
  const project = projects.find((entry) => entry.key === key);
  if (!project && key !== DOHA_PROJECT) return {};
  const title = project?.[`name_${locale}`] ?? (locale === "ar" ? "الدوحة هيلز" : "Doha Hills");
  const suffix = "/projects/" + key;
  const path = "/" + locale + suffix;
  return { title,
    alternates: { canonical: path, languages: { ar: "/ar" + suffix, en: "/en" + suffix, "x-default": "/ar" + suffix } },
    openGraph: { title, url: path, images: project?.image_url ? [project.image_url] : [] } };
}

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ locale: string; project: string }>; searchParams: Promise<{ plot?: string }> }) {
  const { locale, project: key } = await params;
  if (!isLocale(locale)) notFound();
  const { projects } = await projectsForRequest();
  const project = projects.find((item) => item.key === key);
  if (!project && key !== DOHA_PROJECT) notFound();
  const ar = locale === "ar";
  const name = project?.[`name_${locale}`] ?? (ar ? "الدوحة هيلز" : "Doha Hills");
  const image = project?.image_url || (key === DOHA_PROJECT ? "/doha-hills-plan-cover.webp" : "");
  const preview = key === DOHA_PROJECT && isAwaedPreview();
  const { plot } = await searchParams;
  const initialPlot = typeof plot === "string" && /^(?:[1-9]|[1-6][0-9]|7[01])$/.test(plot) ? plot : undefined;
  const Preview = preview ? (await import("@/components/DohaPreviewPlan")).DohaPreviewPlan : null;
  return <main id="main-content" tabIndex={-1} className="bg-[#F6F8FA]">
    {key === DOHA_PROJECT ? <DohaProjectIntro locale={locale} name={name} location={project?.[`location_${locale}`] || (ar ? "شمال جدة" : "North Jeddah")} description={project?.[`description_${locale}`] ?? ""} /> :
    <header className="bg-[#042A46] text-white">
      <div className="mx-auto grid max-w-7xl gap-5 px-5 py-10 sm:px-8 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:py-14">
        <div>
          <Link href={"/" + locale + "/projects"} className="text-sm font-semibold text-[#F7CE1C] underline">{ar ? "مشاريع عوايد العقارية" : "Awaed Real Estate projects"}</Link>
          <h1 className="mt-3 text-4xl font-bold sm:text-6xl">{name}</h1>
          {project?.[`location_${locale}`] && <p className="mt-4 text-lg">{project[`location_${locale}`]}</p>}
          {project?.[`description_${locale}`] && <p className="mt-4 whitespace-pre-line leading-8 text-white/90">{project[`description_${locale}`]}</p>}
          <nav aria-label={ar ? "أدوات المشروع" : "Project tools"} className="mt-7 flex flex-wrap items-center gap-3">
            <a href="#project-plan" className="rounded-full bg-[#F7CE1C] px-5 py-3 font-bold text-[#042A46]">{ar ? "استكشف المخطط" : "Explore the plan"}</a>
            <Link href={"/" + locale + "/properties?project=" + key} className="rounded-full border border-white/40 px-5 py-3 font-semibold">{ar ? "ابحث في عقارات المشروع" : "Find project listings"}</Link>
            <Link href={"/" + locale + "/favorites"} className="p-2 underline">{ar ? "المفضلة والمقارنة" : "Favorites and comparison"}</Link>
          </nav>
        </div>
        {image && <figure className="overflow-hidden rounded-2xl border border-white/20 bg-white/5">
          <img src={image} alt={name} className="h-56 w-full object-cover sm:h-72" referrerPolicy="no-referrer" />
        </figure>}
      </div>
    </header>}
    {key === DOHA_PROJECT && <DohaMediaGallery locale={locale} />}
    {(["doha-hills","riwa-1","riwa-2","dhahban","albashayer"].includes(key)) && <ProjectGallery locale={locale} project={key===DOHA_PROJECT?"doha":key} />}
    <section id="project-plan" className="mx-auto max-w-[1800px] scroll-mt-24 space-y-4 px-3 py-5 sm:px-6">
      <h2 className="text-3xl font-bold">{ar ? "المخطط التفاعلي" : "Interactive masterplan"}</h2>
      {Preview ? <Preview locale={locale} initialPlot={initialPlot} /> : <PublicPlan locale={locale} project={key} />}
      {key === DOHA_PROJECT && <nav aria-label={ar ? "أدوات المشروع" : "Project tools"} className="flex flex-wrap gap-4 text-sm font-semibold text-[#042A46]">
        <Link href={`/${locale}/properties?project=${key}`} className="underline underline-offset-4">{ar ? "ابحث في عقارات المشروع" : "Find project listings"}</Link>
        <Link href={`/${locale}/favorites`} className="underline underline-offset-4">{ar ? "المفضلة والمقارنة" : "Favorites and comparison"}</Link>
      </nav>}
    </section>
    {key === DOHA_PROJECT && (
      <section id="contact" className="mx-auto max-w-5xl scroll-mt-24 px-5 py-12">
        <h2 className="text-3xl font-bold">{ar ? "تسجيل رغبة شراء في الدوحة هيلز" : "Register purchase interest in Doha Hills"}</h2>
        <CustomerRequestForm locale={locale} project={DOHA_PROJECT} />
      </section>
    )}
  </main>;
}
