import { ProjectGallery } from "@/components/ProjectGallery";
import { notFound } from "next/navigation";
import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import { ProjectNavigation } from "@/components/ProjectNavigation";
import { isLocale } from "@/lib/i18n";
import { demandProjects } from "@/lib/lead-options";
import { PublicPlan } from "@/components/PublicPlan";
import { portfolio } from "@/lib/portfolio";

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
  const cover = portfolio.find(item => item.key === project)!.cover;
  return (
    <main id="main-content" tabIndex={-1} className="text-ink">
      <section className={`text-white ${project === "riwa-1" ? "bg-ink" : "bg-[#174D70]"}`}>
        <div className="mx-auto grid max-w-[1600px] items-center gap-6 px-6 py-12 sm:px-12 lg:grid-cols-2">
          <div>
          <p className="font-semibold text-brass">{ar ? "عوايد العقارية · المشاريع القادمة" : "Awaed Real Estate · Upcoming projects"}</p>
          <h1 className="mt-3 text-[clamp(3rem,7vw,6rem)] font-bold leading-tight">{name}</h1>
          <a href="#interest" className="mt-7 inline-flex bg-brass px-6 py-3 font-bold text-ink">{ar ? "سجّل رغبتك بالشراء" : "Register purchase interest"}</a>
          </div>
          <img src={cover.replace("/thumbs", "")} alt={name} className="aspect-video w-full rounded-xl object-cover" />
        </div>
      </section>
      <ProjectNavigation locale={locale} sections={[
        { id: "overview", label: ar ? "عن المشروع" : "Overview" },
        { id: "project-plan", label: ar ? "المخطط" : "Plan" },
        { id: "interest", label: ar ? "رغبة الشراء" : "Purchase interest" },
      ]} />
      <section id="overview" className="mx-auto max-w-5xl scroll-mt-24 px-6 py-12">
        <h2 className="text-3xl font-bold">{ar ? `عن مشروع ${name}` : `About ${name}`}</h2>
        <p className="mt-4 max-w-prose leading-8">{ar ? "تُعرض تفاصيل المخطط والقطع بعد اعتمادها. سجّل رغبتك ليتمكن فريق عوايد العقارية من التواصل معك عند توفر التفاصيل." : "The site plan and plot details will be published once approved. Register your interest so the Awaed team can contact you when details are available."}</p>
      </section>
      <section id="project-plan" className="mx-auto max-w-7xl scroll-mt-24 space-y-4 px-6 py-10">
        <h2 className="text-3xl font-bold">{ar ? "المخطط التفاعلي" : "Interactive plan"}</h2>
        <PublicPlan locale={locale} project={project} />
      </section>
      <ProjectGallery locale={locale} project={project} />
      <section id="interest" className="scroll-mt-24 bg-[#F5F2ED] px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-bold">{ar ? "تسجيل رغبة شراء" : "Purchase interest registration"}</h2>
          <CustomerRequestForm locale={locale} project={project} />
        </div>
      </section>
    </main>
  );
}
