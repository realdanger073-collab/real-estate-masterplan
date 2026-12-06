import { bashayerKey } from "@/lib/project-visibility";
import { stationProjects } from "@/lib/station-projects";
import type { requireAdmin } from "@/lib/supabase/admin";
import Link from "next/link";
import { catalogPrefix, readProject, type ProjectEntry } from "@/lib/projects";
import { AdminMutationForm, AdminSubmitButton } from "@/components/AdminActionButtons";
import { Field, button, input } from "./management-forms";
import { ProjectLicenses } from "./ProjectRegisters";
import { saveProject } from "./project-actions";
import { isPrivatePlanReview } from "@/lib/preview-project-plan";
import { portfolio } from "@/lib/portfolio";

function ProjectForm({ project }: { project?: ProjectEntry }) {
  return <AdminMutationForm action={saveProject} resetOnSuccess={!project} className="grid gap-4 p-4 sm:grid-cols-2">
    <input type="hidden" name="version" value={project?.updated_at ?? ""} />
    <Field label="معرّف المشروع"><input name="key" className={input} required readOnly={Boolean(project)} defaultValue={project?.key} maxLength={64} pattern="[a-z0-9]+(-[a-z0-9]+)*" dir="ltr" /></Field>
    <Field label="رابط صورة المشروع"><input name="image_url" className={input} type="url" maxLength={512} defaultValue={project?.image_url} dir="ltr" /></Field>
    <Field label="قسم العرض"><select name="stage" className={input} defaultValue={project?.stage ?? "upcoming"}><option value="upcoming">المشاريع القادمة</option><option value="past">المشاريع السابقة</option></select></Field>
    <Field label="ترتيب العرض"><input name="display_order" type="number" min="0" max="9999" step="1" className={input} defaultValue={project?.display_order ?? 100} /></Field>
    <Field label="اسم المشروع بالعربية"><input name="name_ar" className={input} required maxLength={120} defaultValue={project?.name_ar} /></Field>
    <Field label="اسم المشروع بالإنجليزية"><input name="name_en" className={input} required maxLength={120} defaultValue={project?.name_en} dir="ltr" /></Field>
    <Field label="الموقع بالعربية"><input name="location_ar" className={input} maxLength={160} defaultValue={project?.location_ar} /></Field>
    <Field label="الموقع بالإنجليزية"><input name="location_en" className={input} maxLength={160} defaultValue={project?.location_en} dir="ltr" /></Field>
    <Field label="الوصف بالعربية"><textarea name="description_ar" className={input} maxLength={3000} defaultValue={project?.description_ar} /></Field>
    <Field label="الوصف بالإنجليزية"><textarea name="description_en" className={input} maxLength={3000} defaultValue={project?.description_en} dir="ltr" /></Field>
    <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked={project?.key === bashayerKey ? project.portfolio_visible : project?.published} /> {project?.key === bashayerKey ? "إظهار البشاير في الموقع" : "نشر المشروع وعرض قطعه المعتمدة المنشورة"}</label>
    <label className="flex items-center gap-2"><input type="checkbox" name="masterplan_visible" defaultChecked={project?.masterplan_visible ?? true} /> العرض في المخطط العام</label>
    <Field label="خط الطول المعتمد (WGS84)"><input name="map_lng" type="number" min="-180" max="180" step="any" className={input} defaultValue={project?.map_position?.[0]} dir="ltr" /></Field>
    <Field label="خط العرض المعتمد (WGS84)"><input name="map_lat" type="number" min="-85" max="85" step="any" className={input} defaultValue={project?.map_position?.[1]} dir="ltr" /></Field>
    <Field label="مرجع التحقق العام للإحداثيات"><input name="map_source" className={input} maxLength={200} defaultValue={project?.map_source} /></Field>
    <AdminSubmitButton label="حفظ المشروع" className={button} />
  </AdminMutationForm>;
}

export async function ProjectCatalog({ supabase }: { supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"] }) {
  const { data, error } = await supabase.from("project_content").select("key,value,updated_at").like("key", "project:%").order("key").limit(100);
  if (error) return <p role="alert">تعذر تحميل سجل المشاريع.</p>;
  const projects = (data ?? []).flatMap((row) => readProject(row.key.slice(catalogPrefix.length), row.value, row.updated_at) ?? []);
  if (!projects.some(project => project.key === bashayerKey)) {
    const station = stationProjects[bashayerKey];
    projects.push({
      key: bashayerKey,
      name_ar: station.ar.name, name_en: station.en.name,
      description_ar: station.ar.description, description_en: station.en.description,
      location_ar: "", location_en: "", image_url: "",
      published: false, portfolio_visible: false, masterplan_visible: true,
      stage: "upcoming", display_order: 5, map_position: null, map_source: "",
    });
  }
  const review = await isPrivatePlanReview();
  return <div className="space-y-3">
    <p>اربط العقار والمخطط بمعرّف المشروع نفسه. إخفاء المشروع يحجب قطعه عن الجمهور بعد تطبيق ترحيل الصلاحيات.</p>
    {review && <nav aria-label="مراجعة المخططات الهندسية" className="flex flex-wrap gap-2">
      {portfolio.map(project => <Link key={project.key}
        href={`/ar/masterplan?project=${project.key}`}
        className="inline-flex min-h-11 items-center rounded-lg border border-stone bg-white px-3 text-sm font-semibold">
        {project.name.ar}
      </Link>)}
    </nav>}
    <details className="rounded-xl border border-stone bg-white p-3"><summary className="cursor-pointer font-semibold">إضافة مشروع</summary><ProjectForm /></details>
    {projects.map((project) => <details className="rounded-xl border border-stone bg-white p-3" key={project.key}>
      <summary className="cursor-pointer font-semibold">{project.name_ar} · {(project.key === bashayerKey ? project.portfolio_visible : project.published) ? "منشور" : "مخفي"}</summary>
      <ProjectForm key={project.updated_at} project={project} />
    </details>)}
    <ProjectLicenses supabase={supabase} projects={projects} />
  </div>;
}
