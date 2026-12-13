import { ADMIN_PAGE_SIZE, adminPage, adminPageLink, adminSearch, adminSearchFilter } from "@/lib/admin-pagination";
import { AdminWorkspace } from "@/components/AdminWorkspace";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { requireSales } from "@/lib/supabase/sales-auth";
import { requireAdmin,hasAdminAal2 } from "@/lib/supabase/admin";
import { demandProjects, partnershipTypes, type DemandProject, type PartnershipType } from "@/lib/lead-options";
import { uuidPattern } from "@/lib/customer-records";
import { revalidatePath } from "next/cache";
import { signOut } from "@/app/admin/actions";
import {marketingSourceNames} from "@/lib/marketing-report";
import { leadAttributionLabel } from "@/lib/website-analytics";
import { leadTouchEnabled } from "@/lib/lead-touch-server";
import {campaignPreviewEnabled} from "@/lib/marketing-server";

const statuses = { new: "جديد", contacted: "تم التواصل", closed: "مغلق" };

async function updateCustomerRequest(form: FormData) {
  "use server";
  const { supabase, user, isAdmin } = await requireSales();
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  const assigned = String(form.get("assigned_to") ?? "");
  const followup = String(form.get("followup_on") ?? "");
  const notes = String(form.get("internal_notes") ?? "").trim();
  if (!uuidPattern.test(id) || !Object.hasOwn(statuses, status) || notes.length > 2000 ||
    (followup && (!/^\d{4}-\d{2}-\d{2}$/.test(followup) || !Number.isFinite(Date.parse(followup)) ||
      new Date(followup).toISOString().slice(0, 10) !== followup))) throw new Error("Invalid request update");

  const version = String(form.get("readVersion") ?? "");
  const previous = await supabase.from("customer_requests").select("assigned_to,read_at").eq("id", id).maybeSingle();
  if (previous.error || !previous.data || (previous.data.read_at ?? "") !== version) throw new Error("Request changed. Reload before saving.");
  if (!isAdmin && (previous.data.assigned_to !== user.id || form.has("assigned_to"))) throw new Error("Not authorized to assign this request");
  const assignee = form.has("assigned_to") ? assigned : previous.data.assigned_to ?? "";
  if (assignee && assignee !== previous.data.assigned_to) {
    if (!uuidPattern.test(assignee)) throw new Error("Invalid staff assignment");
    const { data, error } = await supabase.from("sales_members").select("user_id").eq("user_id", assignee).eq("active", true).maybeSingle();
    if (error || !data) throw new Error("Invalid staff assignment");
  }
  const update = supabase.from("customer_requests").update({
    status, assigned_to: assignee || null, followup_on: followup || null, internal_notes: notes, read_at: new Date().toISOString(),
  }).eq("id", id);
  const { data, error } = await (version ? update.eq("read_at", version) : update.is("read_at", null)).select("id").maybeSingle();
  if (error || !data) throw new Error("Could not update customer request");
  revalidatePath("/admin");
  revalidatePath("/admin/partnerships");
  revalidatePath("/admin/purchase-interest");
}

async function classifyInterest(form:FormData){
  "use server";
  const {supabase,user}=await requireAdmin();
  const id=String(form.get("id")??""),kind=String(form.get("kind")??"");
  if(!leadTouchEnabled()||!uuidPattern.test(id)||!["public","internal","test"].includes(kind)||!await hasAdminAal2(supabase,user.id))throw new Error("Not authorized");
  const result=await supabase.rpc("awaed_classify_interest",{request_id:id,kind});
  if(result.error||result.data!==true)throw new Error("Classification failed");
  revalidatePath("/admin/purchase-interest");revalidatePath("/admin");
}

export async function CustomerRequestsAdmin({ category, project, id, q, status, unread, page: pageParam }: {
  category: "interest" | "partnership"; project?: string; id?: string; q?: string; status?: string; unread?: string; page?: string;
}) {
  const { user, supabase, isAdmin } = await requireSales();
  const interest = category === "interest";
  const query = supabase.from("customer_requests").select("id,project,name,phone,email,land_location,land_area,partnership_type,notes,status,created_at,plot_id,assigned_to,followup_on,internal_notes,read_at,utm_source,utm_medium,utm_campaign,utm_content", { count: "exact" })
    .eq("category", category);
  if (!isAdmin) query.eq("assigned_to", user.id);
  const search = adminSearch(q);
  const page = adminPage(pageParam);
  const path = interest ? "/admin/purchase-interest" : "/admin/partnerships";
  const filters = { project, id, q: search, status, unread };
  if (search) query.or(adminSearchFilter(search, "name", "phone", "email"));
  if (typeof status === "string" && Object.hasOwn(statuses, status)) query.eq("status", status);
  if (unread === "1") query.is("read_at", null);
  if (interest && project && Object.hasOwn(demandProjects, project)) query.eq("project", project);
  if (id && uuidPattern.test(id)) query.eq("id", id);
  const [{ data, error, count }, { data: staff, error: staffError }] = await Promise.all([
    query.order("created_at", { ascending: false }).order("id").range((page - 1) * ADMIN_PAGE_SIZE, page * ADMIN_PAGE_SIZE - 1),
    supabase.from("sales_members").select("user_id,name,active").order("name"),
  ]);

  const resolved = new Map<string,{source:string|null;campaign:string|null;source_confidence:string|null;duplicate_within_24h:boolean|null;submission_kind:string|null}>();
  if(leadTouchEnabled()&&data?.length){
    const extended=await supabase.from("customer_requests").select("id,source,campaign,source_confidence,duplicate_within_24h,submission_kind").in("id",data.map(x=>x.id));
    if(!extended.error)for(const row of extended.data??[])resolved.set(row.id,row);
  }
  const showMarketing=isAdmin && campaignPreviewEnabled();
  const attribution=showMarketing?await marketingSourceNames(supabase,"customer_requests",(data??[]).map(x=>x.id)).catch(()=>null):new Map<string,string>();
  return (
    <AdminWorkspace section={interest ? "purchaseInterest" : "partnerships"} email={user.email} signOut={signOut} isAdmin={isAdmin}>
      <form className="mb-5 flex flex-wrap items-end gap-3">
        {interest && <label>المشروع<select name="project" defaultValue={project ?? ""} className="block rounded border p-2">
          <option value="">كل المشاريع</option>
          {Object.entries(demandProjects).map(([key, name]) => <option key={key} value={key}>{name.ar}</option>)}
        </select></label>}
        <label>بحث الطلبات<input name="q" defaultValue={search} maxLength={120} className="block rounded border p-2" /></label>
        <label>تصفية الحالة<select name="status" defaultValue={status ?? ""} className="block rounded border p-2">
          <option value="">جميع الحالات</option>
          {Object.entries(statuses).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
        </select></label>
        <label><input type="checkbox" name="unread" value="1" defaultChecked={unread === "1"} /> غير المقروء فقط</label>
        <button className="rounded border bg-white px-4 py-2">تصفية</button>
      </form>
      {!error && <nav aria-label="صفحات الطلبات" className="mb-5 flex gap-3">
        {page > 1 && <a href={adminPageLink(path, page - 1, filters)}>السابق</a>}
        <span>صفحة {page} · {count ?? 0} طلب</span>
        {page * ADMIN_PAGE_SIZE < (count ?? 0) && <a href={adminPageLink(path, page + 1, filters)}>التالي</a>}
      </nav>}
      {staffError && <p role="alert">تعذر تحميل حسابات الموظفين.</p>}
      {error && <p role="alert">تعذر تحميل الطلبات.</p>}
      {!error && !data?.length && <p>لا توجد طلبات.</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {data?.map((item) => (
          <article key={item.id} className="min-w-0 space-y-3 rounded border bg-white p-5">
            <h2 className="text-lg font-bold">{item.name}</h2>
            {!showMarketing && <p className="text-sm">مصدر الزيارة (UTM): {leadAttributionLabel(item) ?? "غير محدد"}</p>}
            {showMarketing&&<p className="text-sm">المؤثر / الحملة: {attribution===null?"تعذر التحقق":attribution.get(item.id)??"غير منسوب"}</p>}
            {resolved.get(item.id)?.source && <p className="text-sm break-words">مصدر الاكتساب: <b dir="ltr">{resolved.get(item.id)?.source}</b>{resolved.get(item.id)?.campaign?" / "+resolved.get(item.id)?.campaign:""} · مستوى الثقة: {resolved.get(item.id)?.source_confidence==="high"?"مرتفع":resolved.get(item.id)?.source_confidence==="medium"?"متوسط":"منخفض"}</p>}
            {resolved.get(item.id)?.duplicate_within_24h===true&&<p className="rounded bg-amber-50 p-2 text-sm font-semibold text-amber-900">رقم مكرر خلال 24 ساعة — الطلب محفوظ</p>}
            {resolved.get(item.id)?.submission_kind==="internal"&&<p className="text-sm font-semibold">طلب داخلي</p>}
            {resolved.get(item.id)?.submission_kind==="test"&&<p className="text-sm font-semibold">طلب تجريبي</p>}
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
            {isAdmin&&interest&&leadTouchEnabled()&&resolved.has(item.id)&&<form action={classifyInterest} className="flex flex-wrap items-end gap-2"><input type="hidden" name="id" value={item.id}/><label>تصنيف الطلب<select name="kind" defaultValue={resolved.get(item.id)?.submission_kind??"public"} className="block rounded border p-2"><option value="public">طلب عميل</option><option value="internal">داخلي</option><option value="test">تجريبي</option></select></label><AdminSubmitButton label="حفظ التصنيف" pendingLabel="جارٍ الحفظ…" className="rounded border px-3 py-2"/></form>}
            <form action={updateCustomerRequest} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="id" value={item.id} />
              <input type="hidden" name="readVersion" value={item.read_at ?? ""} />
              <label>الحالة<select name="status" defaultValue={item.status} className="block rounded border p-2">
                {Object.entries(statuses).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
              </select></label>
              {isAdmin && <label>الموظف المسؤول<select name="assigned_to" defaultValue={item.assigned_to ?? ""} className="block rounded border p-2">
                <option value="">غير معيّن</option>
                {staff?.filter((member) => member.active || member.user_id === item.assigned_to).map((member) =>
                  <option key={member.user_id} value={member.user_id} disabled={!member.active}>{member.name}{member.active ? "" : " (غير نشط)"}</option>)}
              </select></label>}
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
