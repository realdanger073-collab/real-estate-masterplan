import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/InquiryForm";
import { ProjectNavigation } from "@/components/ProjectNavigation";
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
  const contact = ar ? "استفسر عن المشروع" : "Enquire about the project";

  return (
    <main id="main-content" tabIndex={-1} className="text-ink">
      <header className="bg-ink text-white">
        <div className="mx-auto max-w-[1600px] px-6 py-16 sm:px-12 sm:py-24">
          <p className="font-semibold text-brass">{project.offer}</p>
          <h1 className="mt-3 text-[clamp(2.75rem,6vw,5rem)] font-bold leading-tight">{project.name}</h1>
          <a href="#contact" className="mt-7 inline-flex bg-brass px-6 py-3 font-bold text-ink">{contact}</a>
        </div>
      </header>
      <ProjectNavigation locale={locale} sections={[
        { id: "overview", label: ar ? "عن المشروع" : "Overview" },
        { id: "contact", label: ar ? "التواصل" : "Contact" },
      ]} />
      <section id="overview" className="mx-auto max-w-5xl scroll-mt-24 px-6 py-12">
        <h2 className="text-3xl font-bold">{ar ? "عن المشروع" : "Project overview"}</h2>
        <p className="mt-4 max-w-prose leading-8">{project.description}</p>
      </section>
      <section id="contact" className="scroll-mt-24 bg-[#F5F2ED] px-6 py-12">
        <div className="mx-auto max-w-5xl rounded-lg bg-white p-6 sm:p-8">
          <h2 className="text-3xl font-bold">{contact}</h2>
          <InquiryForm labels={getDictionary(locale).home.inquiryForm} locale={locale} initialMessage={project.inquiry} />
        </div>
      </section>
    </main>
  );
}
