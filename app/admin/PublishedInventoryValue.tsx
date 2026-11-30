import type { requireAdmin } from "@/lib/supabase/admin";
import { DOHA_PROJECT, parcelStatuses, type ParcelStatus } from "@/lib/parcel-plan";

const formatter = new Intl.NumberFormat("ar-SA", { style: "currency", currency: "SAR" });

export async function PublishedInventoryValue({ supabase }: { supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"] }) {
  const statuses = new Map<ParcelStatus, { totalHalalas: number; priced: number; unpriced: number }>();
  const pageSize = 200;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from("plots").select("id,price,status").eq("project_key", DOHA_PROJECT)
      .eq("is_published", true).eq("is_demo", false).eq("geometry->properties->>verified_wgs84", "true")
      .in("geometry->properties->>land_use", ["سكني", "Residential", "residential"]).order("id")
      .range(offset, offset + pageSize - 1);
    if (error) return <p role="alert">تعذر تحميل قيم السجلات السكنية الفعلية.</p>;
    for (const row of data as Array<{ status: ParcelStatus; price: number | null }>) {
      const entry = statuses.get(row.status) ?? { totalHalalas: 0, priced: 0, unpriced: 0 };
      if (row.price === null) entry.unpriced++;
      else { entry.priced++; entry.totalHalalas += Math.round(Number(row.price) * 100); }
      statuses.set(row.status, entry);
    }
    if (data.length < pageSize) break;
  }
  const total = [...statuses.values()].reduce((sum, status) => sum + status.totalHalalas, 0);
  const priced = [...statuses.values()].reduce((count, status) => count + status.priced, 0);
  return <section className="rounded-xl border border-stone bg-white p-5">
    <h2 className="text-xl font-bold">قيم السجلات السكنية الفعلية</h2>
    <p className="my-2">القطع المنشورة ذات الاستخدام السكني الموثق فقط. المبالغ أسعار السجلات، وليست متحصلات مالية أو مطابقة لجدول الـ71.</p>
    {statuses.size === 0 ? <p>لا توجد سجلات سكنية مؤهلة للحساب.</p> : <dl className="mt-4 grid gap-4 sm:grid-cols-2">
      <div><dt>إجمالي القيم ذات السعر المسجل</dt><dd>{priced ? formatter.format(total / 100) : "غير متاح"}</dd></div>
      {(Object.keys(parcelStatuses) as ParcelStatus[]).map((status) => {
        const entry = statuses.get(status);
        return <div key={status}><dt>{parcelStatuses[status].ar}</dt><dd>{entry?.priced ? formatter.format(entry.totalHalalas / 100) : "لا توجد قيمة مسجلة"}</dd>
          {!!entry?.unpriced && <dd>{entry.unpriced} قطعة بلا سعر</dd>}</div>;
      })}
    </dl>}
  </section>;
}
