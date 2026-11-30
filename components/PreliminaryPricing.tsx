import "server-only";
import Link from "next/link";
import inventory from "@/docs/data/doha-hills-preliminary-pricing.json";

const format = new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 2 });
const money = (value: number) => `${format.format(value)} ر.س`;

export function PreliminaryPricing() {
  const reported = inventory.reported_summary;
  const tiers = [2800, 3000, 3200, 3500].map((rate, index) => {
    const plots = inventory.plots.filter((row) => row.pricing_tier === index + 1);
    const priced = plots.filter((row) => row.area_m2 !== null);
    const calculatedHalalas = priced.reduce((total, row) => total + Math.round(row.area_m2! * 1000) * rate / 10, 0);
    return { rate, count: plots.length, missing: plots.length - priced.length, calculated: Math.round(calculatedHalalas) / 100, reported: reported.tier_totals_sar[index] };
  });
  const derivedAreaHalalas = tiers.slice(0, 3).reduce((total, tier) => total + Math.round(tier.calculated * 100), 0);
  const contributionGap = reported.discounted_tiers_target_sar - derivedAreaHalalas / 100;
  const knownArea = inventory.plots.reduce((sum, plot) => sum + (plot.area_m2 === null ? 0 : Math.round(plot.area_m2 * 1000)), 0);
  const residualEstimate = (Math.round(reported.net_residential_area_m2 * 1000) - knownArea) * tiers[3].rate / 1000;
  const gap = tiers[3].reported - residualEstimate;

  return <section className="space-y-4 rounded-xl border border-stone bg-white p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">تسعير الدوحة هيلز المبدئي</h2><Link className="underline" href="/admin/pricing/export" prefetch={false}>تصدير البيانات المبدئية CSV</Link></div>
    <p>مرجع داخلي قيد المراجعة. قطع سكنية فقط. المساحات غير المعروفة تبقى فارغة، وحالات البيع تحتاج إلى مطابقة السجلات الفعلية.</p>
    <dl className="grid gap-3 sm:grid-cols-2">
      <div><dt>القيمة التقديرية الواردة</dt><dd className="font-bold">{money(reported.estimated_total_sar)}</dd></div>
      <div><dt>السيولة المستهدفة</dt><dd className="font-bold">{money(reported.discounted_tiers_target_sar)}</dd></div>
    </dl>
    <p role="status" className="rounded-lg bg-amber-50 p-3 text-amber-950">
      فرق الفئة الرابعة بين القيمة الواردة وتقدير المساحة الإجمالية المتبقية {money(gap)}. يحتاج اعتماد المالك.
      {contributionGap !== 0 && ` فرق مستقل بين مجموع الأسعار المحسوبة من المساحات الفردية والسيولة الواردة ${money(contributionGap)}.`}
    </p>
    <div className="overflow-x-auto">
      <table className="w-full text-start text-sm">
        <thead><tr>{["سعر المتر", "القطع", "مساحات مفقودة", "القيمة الواردة", "المحسوب للقطع المعلومة"].map((label) => <th className="p-2 text-start" scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{tiers.map((tier) => <tr key={tier.rate} className="border-t border-stone"><th scope="row" className="p-2 text-start">{money(tier.rate)}</th><td>{format.format(tier.count)}</td><td>{format.format(tier.missing)}</td><td>{money(tier.reported)}</td><td>{tier.missing === tier.count ? "غير متاح" : money(tier.calculated)}</td></tr>)}</tbody>
      </table>
    </div>
    <details><summary className="cursor-pointer font-semibold">تفاصيل القطع السكنية</summary>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">{inventory.plots.map((row) => <li className="rounded border border-stone p-2" key={row.plot_number}>
        القطعة {row.plot_number} · {money(row.price_per_m2_sar)} / م²
        {row.area_m2 === null ? " · المساحة غير متوفرة" : ` · ${format.format(row.area_m2)} م² · ${money(Math.round(row.area_m2 * 1000) * row.price_per_m2_sar / 1000)}`}
      </li>)}</ul>
    </details>
  </section>;
}
