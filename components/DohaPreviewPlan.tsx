import { PreviewRoadMap } from "@/components/PreviewRoadMap";
import { CadReview } from "@/components/CadReview";
import { readCadReview } from "@/lib/cad-review";
import { DOHA_PROJECT } from "@/lib/parcel-plan";
import { getPublicPlan } from "@/lib/public-plan";
import source from "@/data/doha-cad-review.json";
import pricing from "@/docs/data/doha-hills-preliminary-pricing.json";

export async function DohaPreviewPlan({ locale }: { locale: "ar" | "en" }) {
  const ar = locale === "ar";
  const { parcels } = await getPublicPlan(DOHA_PROJECT);
  const datasets = [{ code: "Doha Hills", parcels: source.flatMap((item) => readCadReview(JSON.stringify(item))) }];
  return <section aria-label={ar ? "المخطط الهندسي" : "Engineering plan"} className="space-y-5">
    <PreviewRoadMap locale={locale} parcels={datasets[0].parcels} />
    <CadReview locale={locale} datasets={datasets} listings={parcels} />
    <details className="rounded-2xl border border-stone bg-white p-5">
      <summary className="cursor-pointer font-bold">{ar ? "جدول الأسعار الأولي من مصدر المشروع" : "Preliminary pricing from project records"}</summary>
      <p className="my-3 text-sm text-ink-soft">{ar ? "الأسعار قيد المراجعة. معروض هنا الرقم كما ورد في الجدول دون ربط بالحدود أو بحالات البيع." : "Rates are under review. References are shown as recorded, without linking them to boundaries or sale status."}</p>
      <div className="max-h-80 overflow-auto">
        <table className="w-full text-sm"><thead><tr>{(ar ? ["مرجع القطعة", "المساحة (م²)", "سعر المتر (ر.س)", "القيمة المبدئية (ر.س)"] : ["Plot reference", "Area (m²)", "Rate (SAR/m²)", "Estimated value (SAR)"]).map((heading) => <th key={heading} scope="col" className="p-2 text-start">{heading}</th>)}</tr></thead>
          <tbody>{pricing.plots.map((row) => <tr key={row.plot_number} className="border-t border-stone"><th scope="row" className="p-2 text-start">{row.plot_number}</th><td>{row.area_m2?.toLocaleString(locale) ?? "—"}</td><td>{row.price_per_m2_sar.toLocaleString(locale)}</td><td>{row.estimated_price_sar?.toLocaleString(locale) ?? "—"}</td></tr>)}</tbody>
        </table>
      </div>
    </details>
  </section>;
}
