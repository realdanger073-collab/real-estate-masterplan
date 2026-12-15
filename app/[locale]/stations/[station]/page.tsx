import { isBashayerPublic } from "@/lib/projects";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/InquiryForm";
import { ProjectNavigation } from "@/components/ProjectNavigation";
import { ProjectGallery } from "@/components/ProjectGallery";
import { PublicPlan } from "@/components/PublicPlan";
import { PublicHero } from "@/components/PublicHero";
import { getProjectHeroImages } from "@/lib/project-imagery";
import { portfolio } from "@/lib/portfolio";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";
import { isStationProject, stationProjects } from "@/lib/station-projects";

type Props = { params: Promise<{ locale: string; station: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, station } = await params;
  if (!isLocale(locale) || !isStationProject(station)) return {};
  if (station === "al-bashayer" && !(await isBashayerPublic())) return { robots: { index: false, follow: false } };
  const { name, description } = stationProjects[station][locale];
  const suffix = `/stations/${station}`;
  return {
    title: name,
    description,
    alternates: { canonical: `/${locale}${suffix}`, languages: { ar: `/ar${suffix}`, en: `/en${suffix}`, "x-default": `/ar${suffix}` } },
  };
}

export default async function StationPage({ params }: Props) {
  const { locale, station } = await params;
  if (!isLocale(locale) || !isStationProject(station)) notFound();
  if (station === "al-bashayer" && !(await isBashayerPublic())) notFound();
  const ar = locale === "ar";
  const project = stationProjects[station][locale];
  const listing = portfolio.find(item => item.key === station)!;
  const contact = station === "al-bashayer"
    ? (ar ? "استفسر عن التأجير" : "Enquire about leasing")
    : (ar ? "استفسر عن الشراء" : "Enquire about buying");

  return (
    <main id="main-content" tabIndex={-1} className="lab-project-page" data-lab-page="project">
      <PublicHero images={getProjectHeroImages(station)} title={project.name} lead={project.offer}>
        <a href="#contact" className="awaed-button awaed-button-gold">{contact}</a>
      </PublicHero>
      <ProjectNavigation locale={locale} target="contact" contactLabel={contact} />
      <section id="overview" className="lab-project-overview">
        <h2 className="awaed-section-title">{ar ? "عن المشروع" : "Project overview"}</h2>
        <p className="lab-overview-text">{project.description}</p>
      </section>
      <section id="project-plan" className="awaed-shell awaed-section space-y-4">
        <h2 className="text-3xl font-bold">{ar ? "المخطط التفاعلي" : "Interactive plan"}</h2>
        <PublicPlan locale={locale} project={listing.key} />
      </section>
      <div id="project-gallery" className="scroll-mt-24"><ProjectGallery locale={locale} project={listing.album} projectName={project.name} /></div>
      <section id="contact" className="awaed-section bg-[#F5F2ED]">
        <div className="lab-contact-frame">
          <h2 className="text-3xl font-bold">{contact}</h2>
          <InquiryForm labels={getDictionary(locale).home.inquiryForm} locale={locale} initialMessage={project.inquiry} />
        </div>
      </section>
    </main>
  );
}
