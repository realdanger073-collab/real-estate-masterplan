import { dohaAlternates, localeAlternates } from "@/lib/canonical-navigation";
import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import { ProjectGallery } from "@/components/ProjectGallery";
import { DohaMediaGallery } from "@/components/DohaMediaGallery";
import { PublicHero } from "@/components/PublicHero";
import { getFutureProjectImage, getProjectHeroImages } from "@/lib/project-imagery";
import { DohaProjectIntro, DohaProjectOverview } from "@/components/DohaProjectIntro";
import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedProjects } from "@/lib/projects";
import { ProjectNavigation } from "@/components/ProjectNavigation";
import { InquiryForm } from "@/components/InquiryForm";
import { getDictionary } from "@/lib/dictionaries";
import { demandProjects, type DemandProject } from "@/lib/lead-options";
import { DOHA_PROJECT } from "@/lib/parcel-plan";
import { isAwaedPublicPlanEnabled } from "@/lib/preview-site";
import { PublicPlan } from "@/components/PublicPlan";
import { isLocale } from "@/lib/i18n";
import { isStationProject, stationProjects } from "@/lib/station-projects";

const projectsForRequest = cache(getPublishedProjects);

export async function generateMetadata({ params }: { params: Promise<{ locale: string; project: string }> }): Promise<Metadata> {
  const { locale, project: key } = await params;
  if (!isLocale(locale)) return {};
  const { projects } = await projectsForRequest();
  const project = projects.find((entry) => entry.key === key);
  if (!project && key !== DOHA_PROJECT) return {};
  const title = project?.[`name_${locale}`] ?? (locale === "ar" ? "الدوحة هيلز" : "Doha Hills");
  const suffix = "/projects/" + key;
  const alternates = key === DOHA_PROJECT ? dohaAlternates(locale) : localeAlternates(locale, suffix);
  const path = alternates.canonical;
  return { title,
    alternates,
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
  const station = isStationProject(key) ? stationProjects[key][locale] : undefined;
  const contactLabel = key === "al-bashayer" ? (ar ? "استفسر عن التأجير" : "Enquire about leasing")
    : key === "dhahban" ? (ar ? "استفسر عن شراء المشروع" : "Enquire about buying the project")
    : (ar ? "رغبة الشراء" : "Purchase interest");
  const preview = key === DOHA_PROJECT && isAwaedPublicPlanEnabled();
  const { plot } = await searchParams;
  const initialPlot = typeof plot === "string" && /^(?:[1-9]|[1-6][0-9]|7[01])$/.test(plot) ? plot : undefined;
  const Preview = preview ? (await import("@/components/DohaPreviewPlan")).DohaPreviewPlan : null;
  return <main id="main-content" tabIndex={-1} className={`lab-project-page${key===DOHA_PROJECT?" signature02-doha":""}`} data-lab-page="project">
    {key === DOHA_PROJECT ? <DohaProjectIntro locale={locale} name={name} location={ar ? "حي قباء – شمال جدة" : "Quba District — North Jeddah"} description={project?.[`description_${locale}`] ?? ""} /> :
    <>
      <PublicHero images={getProjectHeroImages(key)} title={name} lead={project?.[`location_${locale}`]}>
        <a href="#project-plan" className="awaed-button awaed-button-gold">{ar ? "استكشف المخطط" : "Explore the plan"}</a>
        <a href="#contact" className="awaed-button awaed-button-glass">{contactLabel}</a>
      </PublicHero>
      <div id="overview" className="awaed-shell awaed-section">
        {!image && project?.image_url && <figure className="mb-6 max-w-3xl"><img src={project.image_url} alt={name} loading="lazy" className="aspect-video w-full rounded-xl object-cover" /><figcaption className="mt-2 text-sm text-ink-soft">{ar ? "صورة تعريفية للمشروع" : "Project reference image"}</figcaption></figure>}
        {project?.[`description_${locale}`] && <p className="mb-5 max-w-prose whitespace-pre-line leading-8">{project[`description_${locale}`]}</p>}
      </div>
    </>}
    <ProjectNavigation locale={locale} gallery={key===DOHA_PROJECT||["riwa-1","riwa-2","dhahban","albashayer","al-bashayer"].includes(key)} contactLabel={contactLabel} />
    {key !== DOHA_PROJECT && (["riwa-1","riwa-2","dhahban","albashayer","al-bashayer"].includes(key)) && <div id="project-gallery"><ProjectGallery locale={locale} project={key === "al-bashayer" ? "albashayer" : key} projectName={name} /></div>}
    <section id="project-plan" className="mx-auto max-w-[1800px] scroll-mt-24 space-y-4 px-3 py-5 sm:px-6">
      <h2 className="text-3xl font-bold">{ar ? "المخطط التفاعلي" : "Interactive masterplan"}</h2>
      {Preview ? <Preview locale={locale} initialPlot={initialPlot} /> : <PublicPlan locale={locale} project={key} />}
    </section>
    {key === DOHA_PROJECT && <DohaProjectOverview locale={locale} name={name} location={ar ? "حي قباء – شمال جدة" : "Quba District — North Jeddah"} description={project?.[`description_${locale}`] ?? ""} />}
    {key === DOHA_PROJECT && <div id="project-gallery" className="signature02-gallery"><DohaMediaGallery locale={locale} /><ProjectGallery locale={locale} project="doha" projectName={name} /></div>}
      <section id="contact"><div className="lab-contact-frame">
        <h2 className="text-3xl font-bold">{station ? contactLabel : (ar ? "تسجيل رغبة شراء في "+name : "Register purchase interest in "+name)}</h2>
        {Object.hasOwn(demandProjects,key) ? <CustomerRequestForm locale={locale} project={key as DemandProject} /> : <InquiryForm labels={getDictionary(locale).home.inquiryForm} locale={locale} initialMessage={station?.inquiry ?? ((ar ? "أرغب في الاستفسار عن مشروع " : "I would like to enquire about ")+name)} />}
      </div></section>
  </main>;
}
