import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/InquiryForm";
import { ProjectNavigation } from "@/components/ProjectNavigation";
import { ProjectGallery } from "@/components/ProjectGallery";
import { PublicPlan } from "@/components/PublicPlan";
import { PublicHero } from "@/components/PublicHero";
import { futureConcept, projectImages } from "@/lib/project-imagery";
import { portfolio } from "@/lib/portfolio";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";
import { isStationProject, stationProjects } from "@/lib/station-projects";

type Props = { params: Promise<{ locale: string; station: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, station } = await params;
  if (!isLocale(locale) || !isStationProject(station)) return {};
  const { name, description } = stationProjects[station][locale];
  const suffix = `/stations/${station}`;
  return {
    title: name,
    description,
    alternates: { canonical: `/${locale}${suffix}`, languages: { ar: `/ar${suffix}`, en: `/en${suffix}` } },
  };
}

export default async function StationPage({ params }: Props) {
  const { locale, station } = await params;
  if (!isLocale(locale) || !isStationProject(station)) notFound();
  const ar = locale === "ar";
  const project = stationProjects[station][locale];
  const listing = portfolio.find(item => item.key === station)!;
  const contact = station === "al-bashayer"
    ? (ar ? "استفسر عن التأجير" : "Enquire about leasing")
    : (ar ? "استفسر عن الشراء" : "Enquire about buying");

  return (
    <main id="main-content" tabIndex={-1} className="text-ink">
      <PublicHero image={projectImages[station]} title={project.name} caption={futureConcept[locale]} lead={project.offer}>
        <a href="#contact" className="awaed-button awaed-button-gold">{contact}</a>
      </PublicHero>
      <ProjectNavigation locale={locale} sections={[
        { id: "overview", label: ar ? "عن المشروع" : "Overview" },
        { id: "project-plan", label: ar ? "المخطط" : "Plan" },
        { id: "project-gallery", label: ar ? "المعرض" : "Gallery" },
        { id: "contact", label: ar ? "التواصل" : "Contact" },
      ]} />
      <section id="overview" className="awaed-shell awaed-section awaed-editorial-intro">
        <h2 className="awaed-section-title">{ar ? "عن المشروع" : "Project overview"}</h2>
        <p className="mt-4 max-w-prose leading-8">{project.description}</p>
      </section>
      <section id="project-plan" className="awaed-shell awaed-section space-y-4">
        <h2 className="text-3xl font-bold">{ar ? "المخطط التفاعلي" : "Interactive plan"}</h2>
        <PublicPlan locale={locale} project={listing.key} />
      </section>
      <div id="project-gallery" className="scroll-mt-24"><ProjectGallery locale={locale} project={listing.album} /></div>
      <section id="contact" className="awaed-section bg-[#F5F2ED]">
        <div className="awaed-shell awaed-contact-panel">
          <h2 className="text-3xl font-bold">{contact}</h2>
          <InquiryForm labels={getDictionary(locale).home.inquiryForm} locale={locale} initialMessage={project.inquiry} />
        </div>
      </section>
    </main>
  );
}
