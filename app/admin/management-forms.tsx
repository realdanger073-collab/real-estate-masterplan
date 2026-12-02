import { AdminMutationForm, AdminSubmitButton, ConfirmSubmitButton } from "@/components/AdminActionButtons";
import { ConfirmPublishCheckbox } from "@/components/ConfirmPublishCheckbox";
import { dohaReferenceNumber } from "@/lib/doha-draft-id";
import { createOffer, createPlot, createService, deleteOffer, deletePlot, deleteService, removePropertyImage, updateOffer, updatePlot, updatePlotGeometry, updatePlotMedia, updateService } from "./actions";
import { plotStatuses, type PlotRow, type ServiceRow, type OfferRow } from "./dashboard-data";

export const input = "block w-full min-w-0 rounded-lg border border-[#CBD7E1] bg-white px-3 py-2.5 text-sm font-normal text-ink";
export const button = "inline-flex min-h-10 items-center justify-center rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-sea";
export const secondary = "inline-flex min-h-10 items-center justify-center rounded-lg border border-[#CBD7E1] bg-white px-3 py-2 text-sm font-semibold text-ink hover:bg-stone";
const danger = "rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-800 hover:bg-red-50";
const panel = "rounded-2xl border border-stone bg-white p-4 sm:p-6";

export function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return <label className={`block min-w-0 space-y-1.5 text-sm font-semibold ${wide ? "sm:col-span-2" : ""}`}><span>{label}</span>{children}</label>;
}

function MediaFields({ plot }: { plot?: PlotRow }) {
  return (
    <>
      <Field label="رابط الصورة الرئيسية"><input name="cover_image_url" type="url" maxLength={2048} className={input} defaultValue={plot?.cover_image_url ?? ""} /></Field>
      <Field label="رفع صورة رئيسية"><input name="cover_file" type="file" accept="image/jpeg,image/png,image/webp" className={input} /></Field>
      <Field label="روابط صور المعرض، رابط في كل سطر"><textarea name="gallery_images" rows={3} className={input} defaultValue={plot?.gallery_images?.join("\n") ?? ""} /></Field>
      <Field label="رفع صور المعرض"><input name="gallery_files" type="file" accept="image/jpeg,image/png,image/webp" multiple className={input} /></Field>
    </>
  );
}

export function PlotForm({ plot }: { plot?: PlotRow }) {
  const reference = plot && dohaReferenceNumber(plot.id) !== null;
  return (
    <section aria-label={plot ? "تعديل العقار" : "إضافة عقار"} className={panel}>
      <h2 className="text-lg font-bold">{plot ? `تعديل القطعة ${plot.plot_number}` : "إضافة قطعة أرض أو عقار"}</h2>
      <AdminMutationForm action={plot ? updatePlot : createPlot} resetOnSuccess={!plot} className="mt-5 grid gap-4 sm:grid-cols-2">
        {plot && <input type="hidden" name="id" value={plot.id} />}
        <Field label="معرّف المشروع"><input name="project_key" readOnly={reference} maxLength={64} pattern="[a-z0-9]+(-[a-z0-9]+)*" required dir="ltr" className={input} defaultValue={plot?.project_key ?? "doha-hills"} /></Field>
        <Field label="رقم القطعة"><input name="plot_number" readOnly={reference} maxLength={40} required className={input} defaultValue={plot?.plot_number} /></Field>
        <Field label="رقم البلوك"><input name="block_number" readOnly={reference} maxLength={40} required className={input} defaultValue={plot?.block_number} /></Field>
        <Field label="المساحة بالمتر المربع"><input name="area_m2" type="number" min="0.01" max="1000000" step="0.01" required className={input} defaultValue={plot?.area_m2} /></Field>
        <Field label="السعر بالريال السعودي"><input name="price" type="number" min="0" max="999999999999.99" step="0.01" className={input} defaultValue={plot?.price ?? ""} /></Field>
        <Field label="الحالة"><select name="status" className={input} defaultValue={plot?.status ?? "available"}>{Object.entries(plotStatuses).filter(([value]) => !reference || plot?.is_published || value === "not_offered").map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
        <Field label="عنوان العقار"><input name="title" minLength={3} maxLength={160} className={input} defaultValue={plot?.title ?? ""} /></Field>
        <Field label="الموقع الوصفي"><input name="location_label" maxLength={240} className={input} defaultValue={plot?.location_label ?? ""} /></Field>
        <Field label="رابط خرائط Google"><input name="google_maps_url" type="url" className={input} defaultValue={plot?.google_maps_url ?? ""} /></Field>
        <Field label="وصف العقار" wide><textarea name="description" maxLength={8000} rows={3} className={input} defaultValue={plot?.description ?? ""} /></Field>
        <MediaFields plot={plot} />
        {reference && plot?.is_published ? <input type="hidden" name="is_published" value="on" /> : reference ? <p className="text-sm">مسودة الدوحة هيلز. تظهر المساحة والسعر المبدئي في المعاينة فقط. النشر التجاري يتطلب اعتماد المطابقة.</p> : <label className="flex items-center gap-2 text-sm font-semibold"><ConfirmPublishCheckbox defaultChecked={plot?.is_published ?? false} /> نشر للعامة</label>}
        <AdminSubmitButton label={plot ? "حفظ العقار" : "إضافة القطعة"} className={button} />
      </AdminMutationForm>
      {plot && !reference && <AdminMutationForm action={deletePlot} className="mt-4 space-y-2 border-t border-stone pt-4">
        <input type="hidden" name="id" value={plot.id} />
        <ConfirmSubmitButton label="حذف القطعة" confirmation="سيُحذف سجل القطعة نهائيًا. هل تريد المتابعة؟" className={danger} />
      </AdminMutationForm>}
    </section>
  );
}

export function MediaForm({ plot }: { plot: PlotRow }) {
  const images = [...new Set([plot.cover_image_url, ...(plot.gallery_images ?? [])].filter((url): url is string => Boolean(url)))];
  return (
    <section aria-label="وسائط العقار" className={panel}>
      <h2 className="text-lg font-bold">وسائط القطعة {plot.plot_number}</h2>
      <AdminMutationForm action={updatePlotMedia} className="mt-4 grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="id" value={plot.id} />
        <input type="hidden" name="updated_at" value={plot.updated_at} />
        <MediaFields plot={plot} />
        <div className="sm:col-span-2"><AdminSubmitButton label="حفظ الوسائط" className={button} /></div>
      </AdminMutationForm>
      {images.length === 0 ? <p className="mt-4 text-sm text-ink-soft">لا توجد صور مرتبطة بهذه القطعة.</p> : (
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((url, index) => (
            <li key={url} className="overflow-hidden rounded-xl border border-stone">
              {/* Property media includes verified external HTTPS links. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`صورة القطعة ${plot.plot_number}، ${index + 1}`} loading="lazy" className="aspect-[4/3] w-full bg-stone object-cover" />
              <AdminMutationForm action={removePropertyImage} className="space-y-2 p-2">
                <input type="hidden" name="plot_id" value={plot.id} />
                <input type="hidden" name="image_url" value={url} />
                <ConfirmSubmitButton label="حذف الصورة" confirmation="سيزال ارتباط الصورة بهذا العقار. هل تريد المتابعة؟" className={danger} />
              </AdminMutationForm>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function GeometryForm({ plot }: { plot: PlotRow }) {
  return (
    <section aria-label="حدود القطعة" className={panel}>
      <h2 className="text-lg font-bold">حدود القطعة {plot.plot_number}</h2>
      <p className="mt-1 text-sm text-ink-soft">الإصدار {plot.geometry_version}. أدخل بيانات الحدود المعتمدة بصيغة كائن JSON، أو اترك الحقل فارغًا لإزالة الحدود.</p>
      <AdminMutationForm action={updatePlotGeometry} className="mt-4 space-y-3">
        <input type="hidden" name="id" value={plot.id} />
        <input type="hidden" name="geometry_version" value={plot.geometry_version} />
        <Field label="بيانات الحدود"><textarea name="geometry" dir="ltr" rows={8} maxLength={100000} spellCheck={false} className={`${input} font-mono`} defaultValue={plot.geometry ? JSON.stringify(plot.geometry, null, 2) : ""} /></Field>
        {plot.geometry && <label className="flex items-center gap-2 text-sm"><input name="confirm_geometry_replace" type="checkbox" required /> أؤكد استبدال الحدود أو إزالتها.</label>}
        <AdminSubmitButton label="حفظ حدود القطعة" className={button} />
      </AdminMutationForm>
    </section>
  );
}

export function ContentForm({ kind, item }: { kind: "services" | "offers"; item?: ServiceRow | OfferRow }) {
  const isOffer = kind === "offers";
  const offer = item && "image_url" in item ? item : undefined;
  const service = item && "sort_order" in item ? item : undefined;
  const name = isOffer ? "العرض" : "الخدمة";
  const action = isOffer ? (item ? updateOffer : createOffer) : (item ? updateService : createService);
  return (
    <section className={panel} aria-label={item ? `تعديل ${name}` : `إضافة ${name}`}>
      <h2 className="text-lg font-bold">{item ? `تعديل ${name}` : `إضافة ${name}`}</h2>
      <AdminMutationForm action={action} resetOnSuccess={!item} className="mt-4 grid gap-4 sm:grid-cols-2">
        {item && <input type="hidden" name="id" value={item.id} />}
        <Field label={`اسم ${name}`}><input name="title" minLength={3} maxLength={160} required className={input} defaultValue={item?.title} /></Field>
        {isOffer ? (
          <>
            <Field label="رابط صورة العرض"><input name="image_url" type="url" className={input} defaultValue={offer?.image_url ?? ""} /></Field>
            <Field label="بداية العرض"><input name="starts_at" type="date" className={input} defaultValue={offer?.starts_at ?? ""} /></Field>
            <Field label="نهاية العرض"><input name="ends_at" type="date" className={input} defaultValue={offer?.ends_at ?? ""} /></Field>
          </>
        ) : <Field label="ترتيب العرض"><input name="sort_order" type="number" min={0} max={100000} className={input} defaultValue={service?.sort_order ?? 0} /></Field>}
        <Field label={`وصف ${name}`} wide><textarea name="description" minLength={10} maxLength={4000} rows={3} required className={input} defaultValue={item?.description} /></Field>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="is_published" defaultChecked={item?.is_published ?? false} /> نشر للعامة</label>
        <AdminSubmitButton label={item ? `حفظ ${name}` : `إضافة ${name}`} className={button} />
      </AdminMutationForm>
      {item && <AdminMutationForm action={isOffer ? deleteOffer : deleteService} className="mt-4 space-y-2 border-t border-stone pt-4">
        <input type="hidden" name="id" value={item.id} />
        <ConfirmSubmitButton label={`حذف ${name}`} confirmation={`هل تريد حذف ${name} نهائيًا؟`} className={danger} />
      </AdminMutationForm>}
    </section>
  );
}
