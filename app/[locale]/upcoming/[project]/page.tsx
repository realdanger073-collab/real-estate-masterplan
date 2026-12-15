import { ProjectGallery } from "@/components/ProjectGallery";
import { notFound } from "next/navigation";
import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import { ProjectNavigation } from "@/components/ProjectNavigation";
import { isLocale } from "@/lib/i18n";
import { demandProjects } from "@/lib/lead-options";
import { PublicPlan } from "@/components/PublicPlan";
import { PublicHero } from "@/components/PublicHero";
import { getProjectHeroImages } from "@/lib/project-imagery";

type Props = { params: Promise<{ locale: string; project: string }> };

function projectRoute(locale: "ar" | "en", project: "riwa-1" | "riwa-2") {
  return `${locale === "ar" ? "" : "/en"}/riwa${project.slice(-1)}`;
}

export async function generateMetadata({ params }: Props) {
  const { locale, project } = await params;
  if (!isLocale(locale) || (project !== "riwa-1" && project !== "riwa-2")) return {};
  const title = demandProjects[project][locale];
  const description = locale === "ar"
    ? `تعرّف على مشروع ${title} وسجّل رغبتك بالشراء لدى عوايد العقارية.`
    : `Explore ${title} and register your interest in buying through Awaed Real Estate.`;
  return {
    title,
    description,
    alternates: {
      canonical: projectRoute(locale, project),
      languages: { ar: projectRoute("ar", project), en: projectRoute("en", project), "x-default": projectRoute("ar", project) },
    },
  };
}

export default async function RiwaPage({ params }: Props) {
  const { locale, project } = await params;
  if (!isLocale(locale) || (project !== "riwa-1" && project !== "riwa-2")) notFound();
  const ar = locale === "ar";
  const name = demandProjects[project][locale];
  return (
    <main id="main-content" tabIndex={-1} className="lab-project-page" data-lab-page="project">
      <PublicHero images={getProjectHeroImages(project)} title={name}
        lead={ar ? "تعرّف على المشروع وسجّل رغبتك بالشراء لدى عوايد العقارية." : "Explore the project and register your purchase interest with Awaed Real Estate."}>
        <a href="#interest" className="awaed-button awaed-button-gold">{ar ? "سجّل رغبتك بالشراء" : "Register purchase interest"}</a>
      </PublicHero>
      <ProjectNavigation locale={locale} target="interest" />
      <section id="overview" className="lab-project-overview">
        <h2 className="awaed-section-title">{ar ? `عن مشروع ${name}` : `About ${name}`}</h2>
        <p className="lab-overview-text">{ar ? "قريبًا، سجّل اهتمامك." : "Coming soon. Register your interest."}</p>
      </section>
      <section id="project-plan" className="awaed-shell awaed-section space-y-4">
        <h2 className="text-3xl font-bold">{ar ? "المخطط التفاعلي" : "Interactive plan"}</h2>
        <PublicPlan locale={locale} project={project} />
      </section>
      <section id="project-gallery"><ProjectGallery locale={locale} project={project} projectName={name} /></section>
      <section id="interest" className="awaed-section bg-[#F5F2ED]">
        <div className="lab-contact-frame">
          <h2 className="text-3xl font-bold">{ar ? "تسجيل رغبة شراء" : "Purchase interest registration"}</h2>
          <CustomerRequestForm locale={locale} project={project} />
        </div>
      </section>
    </main>
  );
}
