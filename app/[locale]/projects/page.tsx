import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { getPublishedProjects } from "@/lib/projects";

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { projects, unavailable } = await getPublishedProjects();
  const ar = locale === "ar";
  return <main id="main-content" tabIndex={-1} className="mx-auto min-h-[65vh] max-w-7xl px-5 py-10">
    <h1 className="mb-6 text-3xl font-bold">{ar ? "مشاريع عوايد" : "Awaed projects"}</h1>
    {unavailable && <p role="alert">{ar ? "تعذر تحميل المشاريع." : "Projects are temporarily unavailable."}</p>}
    {!unavailable && !projects.length && <p>{ar ? "لا توجد مشاريع منشورة." : "No published projects."}</p>}
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{projects.map((project) => <li key={project.key} className="rounded-2xl border border-stone bg-white p-5">
      <Link className="font-bold underline" href={`/${locale}/projects/${project.key}`}>{project[`name_${locale}`]}</Link>
      {project[`location_${locale}`] && <p className="mt-2">{project[`location_${locale}`]}</p>}
    </li>)}</ul>
    <Link className="mt-6 inline-block underline" href={`/${locale}/project`}>{ar ? "المخطط العقاري" : "Property masterplan"}</Link>
  </main>;
}
