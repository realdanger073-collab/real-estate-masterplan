import { AdminWorkspace } from "@/components/AdminWorkspace";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { RecordCard, RecordField, RecordNote, recordInput } from "@/components/AdminRecordFields";
import { requireAdmin } from "@/lib/supabase/admin";
import { matchesCustomer, resaleStages, type Customer, type Resale } from "@/lib/customer-records";
import { signOut } from "../actions";
import { saveResale } from "../customer-record-actions";

type SoldPlot = { id: string; project_key: string; plot_number: string; block_number: string; area_m2: number };

function ResaleForm({ plots, entry }: { plots: SoldPlot[]; entry?: { key: string; version: string; value: Resale } }) {
  const value = entry?.value;
  return (
    <form action={saveResale} className="mt-4 grid gap-3 sm:grid-cols-2">
      {entry && <><input type="hidden" name="id" value={entry.key.slice(7)} /><input type="hidden" name="version" value={entry.version} /></>}
      <RecordField label="اسم المالك" name="owner" required maxLength={120} defaultValue={value?.owner} />
      <RecordField label="الجوال" name="phone" type="tel" required maxLength={32} dir="ltr" defaultValue={value?.phone} />
      <RecordField label="البريد الإلكتروني" name="email" type="email" maxLength={254} dir="ltr" defaultValue={value?.email} />
      <label>القطعة المباعة<select required name="plotId" defaultValue={value?.plotId ?? ""} className={recordInput}>
        <option value="">اختر قطعة</option>
        {plots.map((plot) => <option key={plot.id} value={plot.id}>{plot.project_key} · {plot.plot_number} / {plot.block_number}</option>)}
      </select></label>
      <RecordField label="السعر المطلوب (ر.س)" name="askingPrice" type="number" min={0.01} max={1e12} step="any" defaultValue={value?.askingPrice ?? ""} />
      <label>حالة الطلب<select name="stage" defaultValue={value?.stage ?? "requested"} className={recordInput}>
        {Object.entries(resaleStages).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
      </select></label>
      <RecordNote label="بيانات الشراء السابقة" name="previousPurchase" value={value?.previousPurchase} maxLength={1000} />
      <RecordNote label="رغبة المالك وملاحظات الإدارة" name="notes" value={value?.notes} />
      <AdminSubmitButton label="حفظ طلب إعادة البيع" pendingLabel="جارٍ الحفظ…" className="rounded bg-ink p-3 text-white disabled:opacity-50" />
    </form>
  );
}

export default async function ResalePage({ searchParams }: { searchParams: Promise<{ result?: string; stage?: string }> }) {
  const { user, supabase } = await requireAdmin();
  const { result, stage } = await searchParams;
  const [{ data, error }, { data: plots, error: plotsError }, { data: customers }] = await Promise.all([
    supabase.from("project_content").select("key,value,updated_at").like("key", "resale:%").order("updated_at", { ascending: false }).limit(150),
    supabase.from("plots").select("id,project_key,plot_number,block_number,area_m2").eq("status", "sold").eq("is_demo", false).order("plot_number").limit(500),
    supabase.from("project_content").select("value").like("key", "crm:%").limit(200),
  ]);
  const sold = (plots ?? []) as SoldPlot[];
  const requests = (data ?? []).map(({ key, value, updated_at }) => ({ key, version: updated_at, value: value as Resale }))
    .filter(({ value }) => !stage || value.stage === stage);

  return (
    <AdminWorkspace section="resale" email={user.email} signOut={signOut}>
      <div className="space-y-4">
        {result === "saved" && <p role="status">تم حفظ الطلب.</p>}
        {result === "stale" && <p role="alert">تعذر الحفظ. حدّث الصفحة وأعد المحاولة.</p>}
        {result === "plot" && <p role="alert">اختر قطعة مباعة مسجلة.</p>}
        {error || plotsError ? <p role="alert">تعذر تحميل بيانات إعادة البيع.</p> : <>
          {sold.length > 0 ? <RecordCard title="إضافة طلب إعادة بيع"><ResaleForm plots={sold} /></RecordCard> : <p>يُتاح إضافة الطلب عند وجود قطعة مباعة.</p>}
          <form className="flex items-end gap-3">
            <label>حالة الطلب<select name="stage" defaultValue={stage ?? ""} className={recordInput}>
              <option value="">الكل</option>{Object.entries(resaleStages).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
            </select></label>
            <button className="rounded border bg-white px-4 py-2">تصفية</button>
          </form>
          {!requests.length && <p>لا توجد طلبات مطابقة.</p>}
          {requests.map((entry) => {
            const request = entry.value;
            const plot = sold.find(({ id }) => id === request.plotId);
            const matches = request.stage === "approved" && plot ? (customers ?? []).map(({ value }) => value as Customer)
              .filter((customer) => customer.stage !== "purchased" && (!customer.propertyType || /أرض|اراض|أراض|land/i.test(customer.propertyType)) &&
                matchesCustomer(customer, { project: request.project, price: request.askingPrice, area: Number(plot.area_m2) })).slice(0, 8) : [];
            return (
              <RecordCard key={entry.key} title={`${request.owner} · قطعة ${request.plot} · ${resaleStages[request.stage]}`}>
                {matches.length > 0 && <ul className="mt-4">العملاء المطابقون
                  {matches.map((customer) => <li key={customer.phone + customer.name}>{customer.name} · <a className="underline" dir="ltr" href={`tel:${customer.phone}`}>{customer.phone}</a></li>)}
                </ul>}
                <ResaleForm plots={sold} entry={entry} />
              </RecordCard>
            );
          })}
        </>}
      </div>
    </AdminWorkspace>
  );
}
