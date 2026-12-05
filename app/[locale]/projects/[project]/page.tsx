import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import { ProjectGallery } from "@/components/ProjectGallery";
import { DohaMediaGallery } from "@/components/DohaMediaGallery";
import { PublicHero } from "@/components/PublicHero";
import { getFutureProjectImage, futureConcept } from "@/lib/project-imagery";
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
    openGraph: { title, url: path, images: getFutureProjectImage(key) ? [getFutureProjectImage(key)!.src] : [] } };
}

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ locale: string; project: string }>; searchParams: Promise<{ plot?: string }> }) {
  const { locale, project: key } = await params;
  if (!isLocale(locale)) notFound();
  const { projects } = await projectsForRequest();
  const project = projects.find((item) => item.key === key);
  if (!project && key !== DOHA_PROJECT) notFound();
  const ar = locale === "ar";
  const name = project?.[`name_${locale}`] ?? (ar ? "الدوحة هيلز" : "Doha Hills");
  const image = getFutureProjectImage(key);
  const preview = key === DOHA_PROJECT && isAwaedPreview();
  const { plot } = await searchParams;
  const initialPlot = typeof plot === "string" && /^(?:[1-9]|[1-6][0-9]|7[01])$/.test(plot) ? plot : undefined;
  const Preview = preview ? (await import("@/components/DohaPreviewPlan")).DohaPreviewPlan : null;
  return <main id="main-content" tabIndex={-1} className="bg-[#F6F8FA]">
    {key === DOHA_PROJECT ? <DohaProjectIntro locale={locale} name={name} location={ar ? "حي قباء – شمال جدة" : "Quba District — North Jeddah"} description={project?.[`description_${locale}`] ?? ""} /> :
    <>
      <PublicHero image={image} caption={image ? futureConcept[locale] : undefined} title={name} lead={project?.[`location_${locale}`]}>
        <a href="#project-plan" className="awaed-button awaed-button-gold">{ar ? "استكشف المخطط" : "Explore the plan"}</a>
        <Link href={`/${locale}/properties?project=${key}`} className="awaed-button awaed-button-glass">{ar ? "ابحث في عقارات المشروع" : "Find project listings"}</Link>
      </PublicHero>
      <div className="awaed-shell awaed-section">
        {!image && project?.image_url && <figure className="mb-6 max-w-3xl"><img src={project.image_url} alt={name} loading="lazy" className="aspect-video w-full rounded-xl object-cover" /><figcaption className="mt-2 text-sm text-ink-soft">{ar ? "صورة تعريفية للمشروع" : "Project reference image"}</figcaption></figure>}
        {project?.[`description_${locale}`] && <p className="mb-5 max-w-prose whitespace-pre-line leading-8">{project[`description_${locale}`]}</p>}
        <nav aria-label={ar ? "أدوات المشروع" : "Project tools"} className="flex flex-wrap gap-4">
          <Link href={`/${locale}/projects`} className="awaed-button awaed-button-outline">{ar ? "مشاريع عوايد العقارية" : "Awaed Real Estate projects"}</Link>
          <Link href={`/${locale}/favorites`} className="awaed-button awaed-button-outline">{ar ? "المفضلة والمقارنة" : "Favorites and comparison"}</Link>
        </nav>
      </div>
    </>}
    {key === DOHA_PROJECT && <DohaMediaGallery locale={locale} />}
    {key !== DOHA_PROJECT && (["riwa-1","riwa-2","dhahban","albashayer"].includes(key)) && <ProjectGallery locale={locale} project={key} />}
    <section id="project-plan" className="mx-auto max-w-[1800px] scroll-mt-24 space-y-4 px-3 py-5 sm:px-6">
      <h2 className="text-3xl font-bold">{ar ? "المخطط التفاعلي" : "Interactive masterplan"}</h2>
      {Preview ? <Preview locale={locale} initialPlot={initialPlot} /> : <PublicPlan locale={locale} project={key} />}
      {key === DOHA_PROJECT && <nav aria-label={ar ? "أدوات المشروع" : "Project tools"} className="flex flex-wrap gap-4 text-sm font-semibold text-[#042A46]">
        <Link href={`/${locale}/properties?project=${key}`} className="underline underline-offset-4">{ar ? "ابحث في عقارات المشروع" : "Find project listings"}</Link>
        <Link href={`/${locale}/favorites`} className="underline underline-offset-4">{ar ? "المفضلة والمقارنة" : "Favorites and comparison"}</Link>
      </nav>}
    </section>
    {key === DOHA_PROJECT && <ProjectGallery locale={locale} project="doha" />}
    {key === DOHA_PROJECT && (
      <section id="contact" className="mx-auto max-w-5xl scroll-mt-24 px-5 py-12">
        <h2 className="text-3xl font-bold">{ar ? "تسجيل رغبة شراء في الدوحة هيلز" : "Register purchase interest in Doha Hills"}</h2>
        <CustomerRequestForm locale={locale} project={DOHA_PROJECT} />
      </section>
    )}
  </main>;
}
