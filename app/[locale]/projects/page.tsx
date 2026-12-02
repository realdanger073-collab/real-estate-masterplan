import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { getPublishedProjects, type ProjectEntry } from "@/lib/projects";
import { DOHA_PROJECT } from "@/lib/parcel-plan";

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { projects, unavailable } = await getPublishedProjects();
  const ar = locale === "ar";
  const featured = projects.find((entry) => entry.key === DOHA_PROJECT);
  const coming = projects.filter((entry) => entry.key !== DOHA_PROJECT && entry.stage !== "past");
  const past = projects.filter((entry) => entry.key !== DOHA_PROJECT && entry.stage === "past");
  function card(project: ProjectEntry, primary = false) {
    const name = (ar ? project.name_ar : project.name_en);
    const image = project.key === DOHA_PROJECT ? "/doha-hills/concept-overview.webp" : (project.image_url || "");
    return <Link key={project.key} href={`/${locale}/projects/${project.key}`} className={`group relative isolate flex flex-col justify-end overflow-hidden rounded-none bg-[#042A46] p-6 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#042A46] ${primary ? "min-h-[30rem] sm:p-10" : "min-h-52"}`}>
      {image && <img src={image} alt="" loading={primary ? "eager" : "lazy"} className="absolute inset-0 -z-20 h-full w-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105" />}
      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#042A46] via-[#042A46]/70 to-[#042A46]/15" />
      {primary && <span className="mb-2 text-sm font-semibold text-[#F7CE1C]">{ar ? "المشروع الرئيسي" : "Featured project"}</span>}
      <span className={primary ? "text-4xl font-light sm:text-5xl" : "text-xl font-bold"}>{name}</span>
      {(ar ? project.location_ar : project.location_en) && <span className="mt-2 text-white/85">{(ar ? project.location_ar : project.location_en)}</span>}
      <span className="mt-4 font-semibold text-[#F7CE1C]">{ar ? "استكشف المشروع" : "Explore project"} <span aria-hidden="true">↗</span></span>
    </Link>;
  }

  return <main id="main-content" tabIndex={-1} className="min-h-[75vh] bg-[#F5F2ED]">
    <header className="border-b border-stone bg-white">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <h1 className="text-4xl font-light text-[#042A46] sm:text-6xl">{ar ? "مشاريع عوايد العقارية" : "Awaed Real Estate projects"}</h1>
      </div>
    </header>
    <div className="mx-auto max-w-7xl space-y-12 px-5 py-8 sm:px-8">
      {unavailable && <p role="alert" className="rounded-none border bg-white p-4">{ar ? "تعذر تحميل المشاريع." : "Projects are temporarily unavailable."}</p>}
      {!unavailable && <div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
        {featured ? card(featured, true) : <p>{ar ? "لا يوجد مشروع رئيسي منشور." : "There is no published featured project."}</p>}
        <section aria-labelledby="coming-projects" className="space-y-4">
          <h2 id="coming-projects" className="text-2xl font-bold">{ar ? "المشاريع القادمة" : "Upcoming projects"}</h2>
          {coming.length ? coming.map((project) => card(project)) : <p className="rounded-none border border-stone bg-white p-5">{ar ? "لا توجد مشاريع قادمة معلنة." : "No upcoming projects have been announced."}</p>}
        </section>
      </div>}
      {!unavailable && <section aria-labelledby="past-projects">
        <h2 id="past-projects" className="mb-4 text-2xl font-bold">{ar ? "المشاريع السابقة" : "Past projects"}</h2>
        {past.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{past.map((project) => card(project))}</div> : <p className="text-ink-soft">{ar ? "لا توجد مشاريع سابقة منشورة." : "No past projects have been published."}</p>}
      </section>}
    </div>
  </main>;
}
