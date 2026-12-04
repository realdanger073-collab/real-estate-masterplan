import { ProjectGallery } from "@/components/ProjectGallery";
import { notFound } from "next/navigation";
import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import { ProjectNavigation } from "@/components/ProjectNavigation";
import { isLocale } from "@/lib/i18n";
import { demandProjects } from "@/lib/lead-options";
import { PublicPlan } from "@/components/PublicPlan";
import { PublicHero } from "@/components/PublicHero";
import { futureConcept, projectImages } from "@/lib/project-imagery";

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
      languages: { ar: projectRoute("ar", project), en: projectRoute("en", project) },
    },
  };
}

export default async function RiwaPage({ params }: Props) {
  const { locale, project } = await params;
  if (!isLocale(locale) || (project !== "riwa-1" && project !== "riwa-2")) notFound();
  const ar = locale === "ar";
  const name = demandProjects[project][locale];
  return (
    <main id="main-content" tabIndex={-1} className="text-ink">
      <PublicHero image={projectImages[project]} title={name} caption={futureConcept[locale]}
        lead={ar ? "تعرّف على المشروع وسجّل رغبتك بالشراء لدى عوايد العقارية." : "Explore the project and register your purchase interest with Awaed Real Estate."}>
        <a href="#interest" className="awaed-button awaed-button-gold">{ar ? "سجّل رغبتك بالشراء" : "Register purchase interest"}</a>
      </PublicHero>
      <ProjectNavigation locale={locale} sections={[
        { id: "overview", label: ar ? "عن المشروع" : "Overview" },
        { id: "project-plan", label: ar ? "المخطط" : "Plan" },
        { id: "project-gallery", label: ar ? "المعرض" : "Gallery" },
        { id: "interest", label: ar ? "رغبة الشراء" : "Purchase interest" },
      ]} />
      <section id="overview" className="awaed-shell awaed-section awaed-editorial-intro">
        <h2 className="awaed-section-title">{ar ? `عن مشروع ${name}` : `About ${name}`}</h2>
        <p className="mt-4 max-w-prose leading-8">{ar ? "تُعرض تفاصيل المخطط والقطع بعد اعتمادها. سجّل رغبتك ليتمكن فريق عوايد العقارية من التواصل معك عند توفر التفاصيل." : "The site plan and plot details will be published once approved. Register your interest so the Awaed team can contact you when details are available."}</p>
      </section>
      <section id="project-plan" className="awaed-shell awaed-section space-y-4">
        <h2 className="text-3xl font-bold">{ar ? "المخطط التفاعلي" : "Interactive plan"}</h2>
        <PublicPlan locale={locale} project={project} />
      </section>
      <section id="project-gallery"><ProjectGallery locale={locale} project={project} /></section>
      <section id="interest" className="awaed-section bg-[#F5F2ED]">
        <div className="awaed-shell awaed-contact-panel">
          <h2 className="text-3xl font-bold">{ar ? "تسجيل رغبة شراء" : "Purchase interest registration"}</h2>
          <CustomerRequestForm locale={locale} project={project} />
        </div>
      </section>
    </main>
  );
}
