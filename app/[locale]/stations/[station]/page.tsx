import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/InquiryForm";
import { ProjectNavigation } from "@/components/ProjectNavigation";
import { ProjectGallery } from "@/components/ProjectGallery";
import { PublicPlan } from "@/components/PublicPlan";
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
      <header className="bg-ink text-white">
        <div className="mx-auto grid max-w-[1600px] items-center gap-6 px-6 py-12 sm:px-12 lg:grid-cols-2">
          <div>
          <p className="font-semibold text-brass">{project.offer}</p>
          <h1 className="mt-3 text-[clamp(2.75rem,6vw,5rem)] font-bold leading-tight">{project.name}</h1>
          <a href="#contact" className="mt-7 inline-flex bg-brass px-6 py-3 font-bold text-ink">{contact}</a>
          </div>
          <img src={listing.cover.replace("/thumbs", "")} alt={project.name} className="aspect-video w-full rounded-xl object-cover" />
        </div>
      </header>
      <ProjectNavigation locale={locale} sections={[
        { id: "overview", label: ar ? "عن المشروع" : "Overview" },
        { id: "project-plan", label: ar ? "المخطط" : "Plan" },
        { id: "project-gallery", label: ar ? "المعرض" : "Gallery" },
        { id: "contact", label: ar ? "التواصل" : "Contact" },
      ]} />
      <section id="overview" className="mx-auto max-w-5xl scroll-mt-24 px-6 py-12">
        <h2 className="text-3xl font-bold">{ar ? "عن المشروع" : "Project overview"}</h2>
        <p className="mt-4 max-w-prose leading-8">{project.description}</p>
      </section>
      <section id="project-plan" className="mx-auto max-w-7xl scroll-mt-24 space-y-4 px-6 py-10">
        <h2 className="text-3xl font-bold">{ar ? "المخطط التفاعلي" : "Interactive plan"}</h2>
        <PublicPlan locale={locale} project={listing.key} />
      </section>
      <div id="project-gallery" className="scroll-mt-24"><ProjectGallery locale={locale} project={listing.album} /></div>
      <section id="contact" className="scroll-mt-24 bg-[#F5F2ED] px-6 py-12">
        <div className="mx-auto max-w-5xl rounded-lg bg-white p-6 sm:p-8">
          <h2 className="text-3xl font-bold">{contact}</h2>
          <InquiryForm labels={getDictionary(locale).home.inquiryForm} locale={locale} initialMessage={project.inquiry} />
        </div>
      </section>
    </main>
  );
}
