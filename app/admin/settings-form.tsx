import { AdminMutationForm, AdminSubmitButton } from "@/components/AdminActionButtons";
import { approvedQuoteRates } from "@/lib/quote-rates";
import { openingSite } from "@/lib/opening-settings";
import { updateSiteProfile } from "./actions";

export function SettingsForm({ profile }: { profile: Record<string, string> }) {
  const profileValue = (key: string) => profile[key] ?? "";
  return (
      <section id="site-profile" className="rounded-2xl border border-ink/10 bg-white p-5" aria-labelledby="site-profile-heading">
        <h2 id="site-profile-heading" className="text-xl font-bold">بيانات الشركة والتواصل</h2>
        <p className="mt-2 text-sm text-ink-soft">تظهر البيانات المعتمدة في واجهة الموقع. اترك الحقول غير المتوفرة فارغة بدل إدخال بيانات غير مؤكدة.</p>
        <AdminMutationForm action={updateSiteProfile} className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">اسم الشركة بالعربية<input name="company_name_ar" maxLength={160} defaultValue={profileValue("company_name_ar")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">اسم الشركة بالإنجليزية<input name="company_name_en" maxLength={160} defaultValue={profileValue("company_name_en")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm sm:col-span-2">نبذة بالعربية<textarea name="about_ar" maxLength={2000} rows={3} defaultValue={profileValue("about_ar")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm sm:col-span-2">نبذة بالإنجليزية<textarea name="about_en" maxLength={2000} rows={3} defaultValue={profileValue("about_en")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">رقم الهاتف<input name="phone" type="tel" maxLength={40} defaultValue={profileValue("phone")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">البريد الإلكتروني<input name="email" type="email" maxLength={254} defaultValue={profileValue("email")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">رقم واتساب المبيعات بصيغة دولية<input name="whatsapp" type="tel" maxLength={40} defaultValue={profileValue("whatsapp")} placeholder="+9665..." className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">العنوان بالعربية<input name="address_ar" maxLength={240} defaultValue={profileValue("address_ar")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm sm:col-span-2">العنوان بالإنجليزية<input name="address_en" maxLength={240} defaultValue={profileValue("address_en")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">رابط إنستغرام<input name="instagram" type="url" defaultValue={profileValue("instagram")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">رابط منصة إكس<input name="x" type="url" defaultValue={profileValue("x")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">رابط موقع الافتتاح<input name="opening_location_url" type="url" maxLength={500} defaultValue={openingSite(profileValue("opening_location_url"))} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">رابط تيك توك<input name="tiktok" type="url" placeholder="https://www.tiktok.com/@…" defaultValue={profileValue("tiktok")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">رابط سناب شات<input name="snapchat" type="url" defaultValue={profileValue("snapchat")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <label className="text-sm">رابط لينكدإن<input name="linkedin" type="url" defaultValue={profileValue("linkedin")} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2"/></label>
          <div className="sm:col-span-2 border-t pt-4"><h3 className="font-bold">إعدادات تقدير تكاليف الشراء</h3><p className="text-sm">النسب ثابتة للعروض الجديدة لجميع المشاريع. لا تضاف ضريبة على السعي إلى إجمالي العرض.</p></div>
          {([["brokerage_rate","السعي (%)"],["brokerage_vat_rate","ضريبة السعي (%)"],["transfer_tax_rate","ضريبة التصرفات العقارية (%)"]] as const).map(([key,label])=><label key={key} className="text-sm">{label}<input name={key} type="number" min="0" max="100" step="0.01" readOnly value={key==="brokerage_rate"?approvedQuoteRates.brokerage:key==="transfer_tax_rate"?approvedQuoteRates.transfer:approvedQuoteRates.vat} className="mt-1 w-full rounded-lg border bg-slate-50 px-3 py-2"/></label>)}
          <AdminSubmitButton label="حفظ بيانات الموقع" pendingLabel="جارٍ الحفظ…" className="rounded-lg bg-ink px-4 py-3 font-semibold text-white sm:col-span-2"/>
        </AdminMutationForm>
      </section>

  );
}
