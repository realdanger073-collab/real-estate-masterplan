import { AdminWorkspace } from "@/components/AdminWorkspace";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { requireAdmin } from "@/lib/supabase/admin";
import { demandProjects, partnershipTypes, type DemandProject, type PartnershipType } from "@/lib/lead-options";
import { uuidPattern } from "@/lib/customer-records";
import { revalidatePath } from "next/cache";
import { signOut } from "@/app/admin/actions";

const statuses = { new: "جديد", contacted: "تم التواصل", closed: "مغلق" };

async function updateCustomerRequest(form: FormData) {
  "use server";
  const { supabase } = await requireAdmin();
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  const assigned = String(form.get("assigned_to") ?? "");
  const followup = String(form.get("followup_on") ?? "");
  const notes = String(form.get("internal_notes") ?? "").trim();
  if (!uuidPattern.test(id) || !Object.hasOwn(statuses, status) || notes.length > 2000 ||
    (followup && (!/^\d{4}-\d{2}-\d{2}$/.test(followup) || !Number.isFinite(Date.parse(followup)) ||
      new Date(followup).toISOString().slice(0, 10) !== followup))) throw new Error("Invalid request update");

  if (assigned) {
    const { data, error } = await supabase.from("sales_members").select("user_id").eq("user_id", assigned).eq("active", true).maybeSingle();
    if (!uuidPattern.test(assigned) || error || !data) throw new Error("Invalid staff assignment");
  }
  const { data, error } = await supabase.from("customer_requests").update({
    status, assigned_to: assigned || null, followup_on: followup || null, internal_notes: notes, read_at: new Date().toISOString(),
  }).eq("id", id).select("id").maybeSingle();
  if (error || !data) throw new Error("Could not update customer request");
  revalidatePath("/admin");
    revalidatePath("/admin/partnerships");
  revalidatePath("/admin/purchase-interest");
}

export async function CustomerRequestsAdmin({ category, project, id }: { category: "interest" | "partnership"; project?: string; id?: string }) {
  const { user, supabase } = await requireAdmin();
  const interest = category === "interest";
  const query = supabase.from("customer_requests").select("id,project,name,phone,email,land_location,land_area,partnership_type,notes,status,created_at,plot_id,assigned_to,followup_on,internal_notes,read_at")
    .eq("category", category).order("created_at", { ascending: false }).limit(100);
  if (interest && project && Object.hasOwn(demandProjects, project)) query.eq("project", project);
  if (id && uuidPattern.test(id)) query.eq("id", id);
  const [{ data, error }, { data: staff, error: staffError }] = await Promise.all([query, supabase.from("sales_members").select("user_id,name,active").order("name")]);

  return (
    <AdminWorkspace section={interest ? "purchaseInterest" : "partnerships"} email={user.email} signOut={signOut}>
      {interest && <form className="mb-5 flex flex-wrap items-end gap-3">
        <label>المشروع<select name="project" defaultValue={project ?? ""} className="block rounded border p-2">
          <option value="">كل المشاريع</option>
          {Object.entries(demandProjects).map(([key, name]) => <option key={key} value={key}>{name.ar}</option>)}
        </select></label>
        <button className="rounded border bg-white px-4 py-2">تصفية</button>
      </form>}
      {staffError && <p role="alert">تعذر تحميل حسابات الموظفين.</p>}
      {error && <p role="alert">تعذر تحميل الطلبات.</p>}
      {!error && !data?.length && <p>لا توجد طلبات.</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {data?.map((item) => (
          <article key={item.id} className="min-w-0 space-y-3 rounded border bg-white p-5">
            <h2 className="text-lg font-bold">{item.name}</h2>
            <div className="flex flex-wrap gap-3 text-sm">
              <a href={`tel:${item.phone}`} dir="ltr" className="underline">{item.phone}</a>
              {item.email && <a href={`mailto:${item.email}`} dir="ltr" className="break-all underline">{item.email}</a>}
            </div>
            {interest ? <p>{demandProjects[item.project as DemandProject]?.ar}</p> :
              <p>{partnershipTypes[item.partnership_type as PartnershipType]?.ar} · {item.land_location} · {item.land_area} م²</p>}
            {!item.read_at && <p className="font-semibold text-amber-900">غير مقروء</p>}
            {item.plot_id && <a className="underline" href={`/admin?section=plots&id=${item.plot_id}`}>القطعة المرتبطة</a>}
            {item.notes && <p className="whitespace-pre-wrap break-words">{item.notes}</p>}
            <p className="text-sm">{new Date(item.created_at).toLocaleDateString("ar-SA", { timeZone: "Asia/Riyadh", calendar: "gregory" })}</p>
            <form action={updateCustomerRequest} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="id" value={item.id} />
              <label>الحالة<select name="status" defaultValue={item.status} className="block rounded border p-2">
                {Object.entries(statuses).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
              </select></label>
              <label>الموظف المسؤول<select name="assigned_to" defaultValue={item.assigned_to ?? ""} className="block rounded border p-2">
                <option value="">غير معيّن</option>
                {staff?.filter((member) => member.active || member.user_id === item.assigned_to).map((member) =>
                  <option key={member.user_id} value={member.user_id} disabled={!member.active}>{member.name}{member.active ? "" : " (غير نشط)"}</option>)}
              </select></label>
              <label>موعد المتابعة<input type="date" name="followup_on" defaultValue={item.followup_on ?? ""} className="block rounded border p-2" /></label>
              <label className="w-full">ملاحظات المتابعة<textarea name="internal_notes" maxLength={2000} defaultValue={item.internal_notes} className="block w-full rounded border p-2" /></label>
              <AdminSubmitButton label="حفظ الحالة" pendingLabel="جارٍ الحفظ…" className="rounded border px-3 py-2" />
            </form>
          </article>
        ))}
      </div>
    </AdminWorkspace>
  );
}
