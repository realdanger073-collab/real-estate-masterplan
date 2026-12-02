import { AdminMutationForm, AdminSubmitButton } from "@/components/AdminActionButtons";
import { DOHA_PROJECT, object } from "@/lib/parcel-plan";
import type { requireAdmin } from "@/lib/supabase/admin";
import { Field, button, input } from "./management-forms";
import { addTierDraft, saveProjectLicense } from "./project-register-actions";

type Client = Awaited<ReturnType<typeof requireAdmin>>["supabase"];
const date = new Intl.DateTimeFormat("ar-SA", { dateStyle: "medium", timeZone: "Asia/Riyadh" });

export async function TierDrafts({ supabase }: { supabase: Client }) {
  const { data, error } = await supabase.from("project_content").select("key,value,updated_at")
    .like("key", "pricing-draft:" + DOHA_PROJECT + ":%").order("updated_at", { ascending: false }).limit(100);
  return <section className="rounded-xl border border-stone bg-white p-5">
    <h2 className="text-xl font-bold">مسودات الفئات السعرية</h2>
    <p className="my-2">كل حفظ يضيف سجلًا في التاريخ الداخلي. تتطلب الأسعار والخصومات موافقة المالك قبل الاعتماد.</p>
    <AdminMutationForm action={addTierDraft} resetOnSuccess className="grid items-end gap-3 sm:grid-cols-4">
      <Field label="الفئة"><select name="tier" className={input}>{[1, 2, 3, 4].map((index) => <option key={index}>{index}</option>)}</select></Field>
      <Field label="سعر المتر المقترح"><input className={input} type="number" name="rate" required min=".01" max="9999999" step=".01" /></Field>
      <Field label="سبب الاقتراح"><input className={input} name="note" maxLength={400} /></Field>
      <AdminSubmitButton label="حفظ المسودة" className={button} />
    </AdminMutationForm>
    {error ? <p role="alert">تعذر تحميل تاريخ المسودات.</p> : <ul className="mt-4 divide-y divide-stone">
      {(data ?? []).flatMap((entry) => {
        const value = object(entry.value);
        if (!value || typeof value.tier !== "number" || typeof value.rate !== "number") return [];
        const when = entry.updated_at && Number.isFinite(Date.parse(entry.updated_at)) ? date.format(new Date(entry.updated_at)) : "";
        return [<li className="py-2" key={entry.key}>الفئة {value.tier} · {value.rate.toLocaleString("ar-SA")} ر.س/م² · قيد المراجعة {when}{typeof value.note === "string" && value.note ? " · " + value.note : ""}</li>];
      })}
    </ul>}
  </section>;
}

export async function ProjectLicenses({ supabase, projects }: { supabase: Client; projects: Array<{ key: string; name_ar: string }> }) {
  if (!projects.length) return null;
  const { data, error } = await supabase.from("project_content").select("key,value").like("key", "project-license:%").order("updated_at", { ascending: false }).limit(100);
  const names = new Map(projects.map((project) => [project.key, project.name_ar]));
  return <details className="rounded-xl border border-stone bg-white p-3">
    <summary className="cursor-pointer font-semibold">التراخيص والتوثيق الداخلي</summary>
    <p className="my-3">سجّل أرقام التراخيص والسندات من مستندات عوايد العقارية. تبقى السجلات داخل الإدارة لحين التحقق والاعتماد.</p>
    <AdminMutationForm action={saveProjectLicense} resetOnSuccess className="grid gap-3 sm:grid-cols-2">
      <Field label="المشروع"><select name="project_key" className={input}>{projects.map((project) => <option value={project.key} key={project.key}>{project.name_ar}</option>)}</select></Field>
      <Field label="نوع الترخيص"><select name="kind" className={input}><option value="advertisement">ترخيص الإعلان</option><option value="brokerage">رخصة الوساطة</option></select></Field>
      <Field label="رقم الترخيص"><input className={input} name="number" required maxLength={60} /></Field>
      <Field label="مرجع التحقق"><input className={input} name="reference" type="url" maxLength={512} /></Field>
      <Field label="ملاحظات التحقق"><input className={input} name="note" maxLength={400} /></Field>
      <AdminSubmitButton label="حفظ سجل الترخيص" className={button} />
    </AdminMutationForm>
    {error ? <p role="alert">تعذر تحميل سجل التراخيص.</p> : <ul className="mt-4 space-y-2">
      {(data ?? []).flatMap((entry) => {
        const value = object(entry.value);
        const name = names.get(entry.key.split(":")[1]);
        if (!name || !value || typeof value.number !== "string") return [];
        return [<li key={entry.key} className="break-words rounded border border-stone p-2">
          {name} · {value.kind === "brokerage" ? "وساطة" : "إعلان"} · {value.number}
          {typeof value.note === "string" && value.note ? " · " + value.note : ""}
          {typeof value.reference === "string" && value.reference && <span className="block" dir="ltr">{value.reference}</span>}
        </li>];
      })}
    </ul>}
  </details>;
}
