import { getPublicPlan, getSalesWhatsapp, getTransactionRates } from "@/lib/public-plan";
import { DOHA_PROJECT } from "@/lib/parcel-plan";
import { municipalSketch } from "@/lib/doha-municipal-sketch";
import { PreviewRoadMap } from "@/components/PreviewRoadMap";
import { CadReview } from "@/components/CadReview";
import { readCadReview } from "@/lib/cad-review";
import source from "@/data/doha-cad-review.json";
import pricing from "@/docs/data/doha-hills-preliminary-pricing.json";

export async function DohaPreviewPlan({ locale }: { locale: "ar" | "en" }) {
  const ar = locale === "ar";
  const [inventory, whatsapp, rates] = await Promise.all([getPublicPlan(DOHA_PROJECT), getSalesWhatsapp(), getTransactionRates()]);
  const datasets = [{ code: "Doha Hills", parcels: source.flatMap((item) => readCadReview(JSON.stringify(item))) }];
  const colors = ["#CDAF73", "#B2C58F", "#8BB695", "#347359"];
  const summary = pricing.reported_summary;
  return <section aria-label={ar ? "المخطط الهندسي" : "Engineering plan"} className="space-y-5">
    <PreviewRoadMap locale={locale} parcels={municipalSketch} inventory={inventory.parcels} whatsapp={whatsapp} rates={rates} />
    <details open className="rounded-2xl border border-stone bg-white p-5">
      <summary className="cursor-pointer font-bold">{ar ? "جدول الأسعار الأولي من مصدر المشروع" : "Preliminary pricing from project records"}</summary>
      <p className="my-3 text-sm text-ink-soft">{ar ? "الأسعار قيد المراجعة. معروض هنا الرقم كما ورد في الجدول دون ربط بالحدود أو بحالات البيع." : "Rates are under review. References are shown as recorded, without linking them to boundaries or sale status."}</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1,2,3,4].map((tier) => {
          const rows = pricing.plots.filter(row => row.pricing_tier === tier);
          return <div key={tier} className="rounded-xl border border-stone p-3" style={{ borderTop: "6px solid " + colors[tier-1] }}>
            <h4 className="font-bold">{ar ? "الفئة " : "Tier "}{tier}</h4>
            <p>{rows.length} {ar ? "قطعة" : "plots"}</p>
            <p className="text-lg font-bold">{rows[0].price_per_m2_sar.toLocaleString(locale)} {ar ? "ر.س/م²" : "SAR/m²"}</p>
            <p className="text-sm">{summary.tier_totals_sar[tier-1].toLocaleString(locale)} {ar ? "ر.س تقديري" : "SAR estimated"}</p>
          </div>;
        })}
      </div>
      <div className="my-4 rounded-xl bg-[#042A46] p-4 text-white">
        <p>{summary.plot_count} {ar ? "قطعة سكنية" : "residential plots"} · {summary.net_residential_area_m2.toLocaleString(locale,{maximumFractionDigits:3})} m²</p>
        <p className="text-xl font-bold">{summary.estimated_total_sar.toLocaleString(locale)} {ar ? "ر.س إجمالي تقديري" : "SAR estimated total"}</p>
        <p>{ar ? "السيولة المستهدفة للفئات الثلاث الأولى: " : "Target liquidity, first three tiers: "}{summary.discounted_tiers_target_sar.toLocaleString(locale)}</p>
      </div>
      <p className="my-3 text-sm">{ar ? "لا تخفيض دون موافقة المالك. التجاري والمدرسة والمسجد والحدائق والشوارع والخدمات خارج التسعير. تراجع المساحات وفق الصكوك قبل البيع. الألوان مرتبطة بالترقيم البلدي في الرسم التقريبي فقط." : "Owner approval is required for discounts. Commercial land, school, mosque, parks, roads and services are excluded. Verify deed areas before sale. Colors are linked to municipal numbering in the approximate sketch only."}</p>
      <div className="max-h-96 overflow-auto">
        <table className="w-full text-sm"><thead><tr>{(ar ? ["مرجع القطعة", "الفئة", "المساحة (م²)", "سعر المتر (ر.س)", "القيمة المبدئية (ر.س)"] : ["Plot reference", "Tier", "Area (m²)", "Rate (SAR/m²)", "Estimated value (SAR)"]).map((heading) => <th key={heading} scope="col" className="p-2 text-start">{heading}</th>)}</tr></thead>
          <tbody>{pricing.plots.map((row) => <tr key={row.plot_number} className="border-t border-stone"><th scope="row" className="p-2 text-start">{row.plot_number}</th><td><span className="inline-block rounded px-2 py-1 text-[#042A46] bg-white" style={{borderLeft: "6px solid " + colors[row.pricing_tier-1]}}>{row.pricing_tier}</span></td><td>{row.area_m2?.toLocaleString(locale) ?? "—"}</td><td>{row.price_per_m2_sar.toLocaleString(locale)}</td><td>{row.estimated_price_sar?.toLocaleString(locale) ?? "—"}</td></tr>)}</tbody>
        </table>
      </div>
    </details>
    <details className="rounded-2xl border border-stone p-4"><summary className="cursor-pointer font-bold">{ar ? "ملفات هندسية للمراجعة فقط — غير مطابقة للمخطط 722" : "Engineering files for review only — not matched to plan 722"}</summary><CadReview locale={locale} datasets={datasets} listings={[]} /></details>
  </section>;
}
