import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { getPublishedProjects, type ProjectEntry } from "@/lib/projects";
import { RiwaProjects } from "@/components/RiwaProjects";
import { portfolio } from "@/lib/portfolio";
import { getFutureProjectImage } from "@/lib/project-imagery";

export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
  const {locale}=await params;
  if(!isLocale(locale))return {};
  const title=locale==="ar"?"مشاريع عوايد العقارية":"Awaed Real Estate Projects";
  const description=locale==="ar"?"استكشف مشاريع عوايد العقارية والمخططات التفاعلية.":"Explore Awaed Real Estate projects and interactive plans.";
  return {title,description,alternates:{canonical:`/${locale}/projects`,languages:{ar:"/ar/projects",en:"/en/projects","x-default":"/ar/projects"}},openGraph:{title,description,url:`/${locale}/projects`}};
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { projects, unavailable } = await getPublishedProjects();
  const ar = locale === "ar";
  const other = projects.filter(entry => !portfolio.some(project => project.key === entry.key));
  const coming = other.filter((entry) => entry.stage !== "past");
  const past = other.filter((entry) => entry.stage === "past");
  function card(project: ProjectEntry) {
    const name = (ar ? project.name_ar : project.name_en);
    const image = getFutureProjectImage(project.key)?.src;
    return <Link key={project.key} href={`/${locale}/projects/${project.key}`} className="group relative isolate flex min-h-52 flex-col justify-end overflow-hidden rounded-xl bg-[#042A46] p-6 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#042A46]">
      {image && <img src={image} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105" />}
      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#042A46] via-[#042A46]/70 to-[#042A46]/15" />
      <span className="text-xl font-bold">{name}</span>
      {(ar ? project.location_ar : project.location_en) && <span className="mt-2 text-white/85">{(ar ? project.location_ar : project.location_en)}</span>}
      <span className="mt-4 font-semibold text-[#F7CE1C]">{ar ? "استكشف المشروع" : "Explore project"} <span aria-hidden="true">↗</span></span>
    </Link>;
  }

  return <main id="main-content" tabIndex={-1} className="min-h-[75vh] bg-[#F5F2ED]">
    <header className="awaed-editorial-banner text-white">
      <div className="awaed-shell">
        <h1 className="awaed-display">{ar ? "مشاريع عوايد العقارية" : "Awaed Real Estate projects"}</h1>
      </div>
    </header>
    <RiwaProjects locale={locale} includeDoha />
    <div className="mx-auto max-w-7xl space-y-12 px-5 py-8 sm:px-8">
      {unavailable && <p role="alert" className="rounded-none border bg-white p-4">{ar ? "تعذر تحميل المشاريع." : "Projects are temporarily unavailable."}</p>}
      {coming.length > 0 && <div>
        <section aria-labelledby="coming-projects" className="space-y-4">
          <h2 id="coming-projects" className="text-2xl font-bold">{ar ? "المشاريع القادمة" : "Upcoming projects"}</h2>
          {coming.length ? coming.map((project) => card(project)) : <p className="rounded-xl border border-stone bg-white p-5">{ar ? "لا توجد مشاريع قادمة معلنة." : "No upcoming projects have been announced."}</p>}
        </section>
      </div>}
      {past.length > 0 && <section aria-labelledby="past-projects">
        <h2 id="past-projects" className="mb-4 text-2xl font-bold">{ar ? "المشاريع السابقة" : "Past projects"}</h2>
        {past.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{past.map((project) => card(project))}</div> : <p className="text-ink-soft">{ar ? "لا توجد مشاريع سابقة منشورة." : "No past projects have been published."}</p>}
      </section>}
    </div>
  </main>;
}
