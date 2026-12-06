import Link from "next/link";
import { AdminWorkspace } from "@/components/AdminWorkspace";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { RecordCard, RecordField, RecordNote, recordInput } from "@/components/AdminRecordFields";
import { requireAdmin } from "@/lib/supabase/admin";
import { getPublicPlan } from "@/lib/public-plan";
import { demandProjects, type DemandProject } from "@/lib/lead-options";
import { clientStages, matchesCustomer, type Customer } from "@/lib/customer-records";
import { riyadhDate } from "../OperationsOverview";
import { signOut } from "../actions";
import { saveCustomer } from "../customer-record-actions";
import { CustomerRegister } from "./CustomerRegister";
import { ADMIN_PAGE_SIZE, adminPage, adminSearch, adminPageLink, adminSearchFilter } from "@/lib/admin-pagination";

type Staff = { user_id: string; name: string; active: boolean };

function CustomerForm({ entry, staff }: { entry?: { key: string; version: string; value: Customer }; staff: Staff[] }) {
  const value = entry?.value;
  return (
    <form action={saveCustomer} className="mt-4 grid gap-3 sm:grid-cols-2">
      {entry && <><input type="hidden" name="id" value={entry.key.slice(4)} /><input type="hidden" name="version" value={entry.version} /></>}
      <RecordField label="اسم العميل" name="name" required maxLength={120} defaultValue={value?.name} />
      <RecordField label="الجوال" name="phone" type="tel" required maxLength={32} dir="ltr" defaultValue={value?.phone} />
      <RecordField label="البريد الإلكتروني" name="email" type="email" maxLength={254} dir="ltr" defaultValue={value?.email} />
      <label>المشروع<select name="project" defaultValue={value?.project ?? "doha-hills"} className={recordInput}>
        {Object.entries(demandProjects).map(([key, name]) => <option key={key} value={key}>{name.ar}</option>)}
      </select></label>
      <RecordField label="الميزانية (ر.س)" name="budget" type="number" min={0.01} max={1e12} step="any" defaultValue={value?.budget ?? ""} />
      <RecordField label="المساحة المطلوبة (م²)" name="area" type="number" min={0.01} max={1e12} step="any" defaultValue={value?.area ?? ""} />
      <RecordField label="نوع العقار" name="propertyType" maxLength={160} placeholder="مثال: أرض" defaultValue={value?.propertyType} />
      <RecordField label="القطع محل الاهتمام" name="plots" maxLength={500} defaultValue={value?.plots} />
      <label>الحالة<select name="stage" defaultValue={value?.stage ?? "potential"} className={recordInput}>
        {Object.entries(clientStages).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
      </select></label>
      <label>الموظف المسؤول<select name="assignedTo" defaultValue={staff.some((member) => member.user_id === value?.assignedTo) ? value?.assignedTo : ""} className={recordInput}>
        <option value="">غير معيّن</option>
        {staff.filter((member) => member.active || member.user_id === value?.assignedTo).map((member) =>
          <option key={member.user_id} value={member.user_id} disabled={!member.active}>{member.name}</option>)}
      </select></label>
      <RecordField label="موعد المتابعة" name="followup" type="date" defaultValue={value?.followup} />
      <label className="self-end p-2"><input type="checkbox" name="vip" defaultChecked={value?.vip} /> عميل مميز</label>
      <RecordNote label="المواصفات المطلوبة" name="requirements" value={value?.requirements} />
      <RecordNote label="ملاحظات الإدارة" name="notes" value={value?.notes} />
      <RecordNote label="إضافة تواصل إلى السجل" name="contactNote" maxLength={1000} />
      <AdminSubmitButton label="حفظ العميل" pendingLabel="جارٍ الحفظ…" className="rounded bg-ink p-3 text-white" />
    </form>
  );
}

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ filter?: string; q?: string; result?: string; page?: string; registerPage?: string; registerQ?: string; registerSource?: string }> }) {
  const { user, supabase } = await requireAdmin();
  const { filter, q, result, page: pageParam, registerPage, registerQ, registerSource } = await searchParams;
  const page = adminPage(pageParam), search = adminSearch(q);
  const today = riyadhDate();
  let recordsQuery = supabase.from("project_content").select("key,value,updated_at", {count:"exact"}).like("key","crm:%");
  if (filter === "vip") recordsQuery = recordsQuery.eq("value->>vip","true");
  else if (filter === "due") recordsQuery = recordsQuery.neq("value->>followup","").lte("value->>followup",today);
  else if (typeof filter === "string" && Object.hasOwn(clientStages,filter)) recordsQuery = recordsQuery.eq("value->>stage",filter);
  if (search) recordsQuery = recordsQuery.or(adminSearchFilter(search, "value->>name", "value->>phone", "value->>email"));
  const [{ data, error, count }, { parcels }, { data: staff, error: staffError }] = await Promise.all([
    recordsQuery.order("updated_at",{ascending:false}).order("key").range((page-1)*ADMIN_PAGE_SIZE,page*ADMIN_PAGE_SIZE-1),
    getPublicPlan(),
    supabase.from("sales_members").select("user_id,name,active").order("name"),
  ]);
  const records = (data ?? []).map(({ key, updated_at, value }) => ({ key, version: updated_at, value: value as Customer }));

  return (
    <AdminWorkspace section="clients" email={user.email} signOut={signOut}>
      <div className="space-y-4">
        <CustomerRegister supabase={supabase} pageParam={registerPage} queryParam={registerQ} sourceParam={registerSource} preserve={{filter,q,page:pageParam}} />
        {result === "saved" && <p role="status">تم حفظ العميل.</p>}
        {result === "stale" && <p role="alert">تعذر الحفظ. حدّث الصفحة وأعد المحاولة.</p>}
        {error || staffError ? <p role="alert">تعذر تحميل العملاء أو حسابات الموظفين.</p> : <>
          <RecordCard title="إضافة عميل"><CustomerForm staff={staff ?? []} /></RecordCard>
          <form className="flex flex-wrap items-end gap-3 rounded border bg-white p-4">
            <RecordField label="البحث" name="q" maxLength={120} defaultValue={search} />
            {registerPage && <input type="hidden" name="registerPage" value={registerPage}/>}{registerQ && <input type="hidden" name="registerQ" value={registerQ}/>}{registerSource && <input type="hidden" name="registerSource" value={registerSource}/>}
            <label>الفئة<select name="filter" defaultValue={filter ?? ""} className={recordInput}>
              <option value="">الكل</option><option value="vip">العملاء المميزون</option><option value="due">المتابعات المستحقة</option>
              {Object.entries(clientStages).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
            </select></label>
            <button className="rounded border px-4 py-2">تصفية</button>
          </form>
          <nav aria-label="صفحات العملاء اليدويين" className="flex flex-wrap items-center gap-4">{page>1&&<a href={adminPageLink("/admin/clients",page-1,{filter,q:search,registerPage,registerQ,registerSource})}>السابق</a>}<span>صفحة {page} · {count??0} سجل</span>{page*ADMIN_PAGE_SIZE<(count??0)&&<a href={adminPageLink("/admin/clients",page+1,{filter,q:search,registerPage,registerQ,registerSource})}>التالي</a>}</nav>
          {!records.length && <p>لا توجد سجلات مطابقة.</p>}
          {records.map((entry) => {
            const customer = entry.value;
            const landRequested = !customer.propertyType || /أرض|اراض|أراض|land/i.test(customer.propertyType);
            const matches = customer.stage === "purchased" || !landRequested ? [] : parcels.filter((plot) =>
              plot.status === "available" && matchesCustomer(customer, { project: plot.project_key, area: plot.area_m2, price: plot.price })).slice(0, 8);
            return (
              <RecordCard key={entry.key} title={`${customer.name} · ${clientStages[customer.stage]}${customer.vip ? " · مميز" : ""}`}>
                <p className="mt-3">{demandProjects[customer.project as DemandProject]?.ar} · <a className="underline" dir="ltr" href={`tel:${customer.phone}`}>{customer.phone}</a></p>
                {matches.length > 0 && <p className="mt-2">قطع مطابقة للمشروع والميزانية والمساحة: {matches.map((plot) => `${plot.plot_number} / ${plot.block_number}`).join("، ")}</p>}
                <Link className="mt-2 inline-block underline" href={"/admin/sales?customer=" + encodeURIComponent(entry.key)}>عروض أسعار العميل</Link>
                <CustomerForm entry={entry} staff={staff ?? []} />
                {customer.contacts.length > 0 && <section className="mt-6">
                  <h2 className="font-semibold">سجل التواصل</h2>
                  <ul className="mt-2 space-y-2">{[...customer.contacts].reverse().map((contact, time) =>
                    <li key={time} className="break-words border-t pt-2"><time>{new Date(contact.date).toLocaleString("ar-SA", { timeZone: "Asia/Riyadh" })}</time> · {contact.note}</li>
                  )}</ul>
                </section>}
              </RecordCard>
            );
          })}
        </>}
      </div>
    </AdminWorkspace>
  );
}
