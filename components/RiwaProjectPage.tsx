import { notFound } from "next/navigation";
import { PublicPlan } from "@/components/PublicPlan";
import { CustomerRequestForm } from "@/components/CustomerRequestForm";
import { getPublishedProjects } from "@/lib/projects";

export async function RiwaProjectPage({ projectKey }: { projectKey: "riwa-1" | "riwa-2" }) {
  const { projects } = await getPublishedProjects();
  const project = projects.find((entry) => entry.key === projectKey);
  if (!project) notFound();
  return (
    <main dir="rtl" lang="ar" className="min-h-screen bg-white text-ink">
      <header className="bg-ink px-6 py-20 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-brass">عوايد العقارية</p>
          <h1 className="mt-4 text-5xl font-bold">{project.name_ar}</h1>
          {project.location_ar && <p className="mt-4">{project.location_ar}</p>}
        </div>
      </header>
      <section className="mx-auto max-w-7xl space-y-8 px-6 py-12">
        {project.description_ar && <p className="whitespace-pre-line leading-8">{project.description_ar}</p>}
        <section id="project-plan" className="space-y-4 rounded-xl border border-stone p-4">
          <h2 className="text-2xl font-bold">مخطط المشروع</h2>
          <PublicPlan locale="ar" project={projectKey} />
        </section>
        {project.stage === "upcoming" && <section id="contact">
          <h2 className="text-2xl font-bold">تسجيل رغبة شراء</h2>
          <CustomerRequestForm locale="ar" project={projectKey} />
        </section>}
      </section>
    </main>
  );
}
