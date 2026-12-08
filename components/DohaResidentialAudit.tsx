import Link from "next/link";
import { dohaDraftId } from "@/lib/doha-draft-id";
import { dohaReviewRows } from "@/lib/doha-review-register";
import { calculated, reportedBlocks, reportedTotals, residentialPlots, residentialTotals, tierColors, type DohaPlot } from "@/lib/doha-residential";

export function DohaResidentialAudit({ locale, admin = false, plots }: { locale: "ar" | "en"; admin?: boolean; plots: DohaPlot[] | null }) {
  const ar = locale === "ar";
  const fmt = (value: number, digits = 2) => value.toLocaleString(locale, { maximumFractionDigits: digits });
  const blocks = reportedBlocks.map((reported, index) => {
    const block = index + 1;
    return { block, reported, calculated: residentialTotals(residentialPlots.filter((plot) => plot.block === block)).area / 100 };
  });
  const areaGap = Math.round((reportedTotals.net_residential_area_m2 - calculated.area / 100) * 1000) / 1000;
  const priceGap = reportedTotals.estimated_total_sar - calculated.price / 100;
  if (!plots) return <p role="alert">{ar ? "تعذر تحميل تقديرات المعاينة." : "Preview estimates could not be loaded."}</p>;
  const current = residentialTotals(plots);
  return <details open={admin || undefined} className="rounded-2xl border border-stone bg-white p-5">
  <summary className="cursor-pointer font-bold">{admin ? (ar ? "جدول القطع السكنية ومطابقة الإجماليات" : "Residential plot schedule and reconciliation") : (ar ? "جدول القطع السكنية" : "Residential plot schedule")}</summary>
    <p className="my-3 text-sm text-ink-soft">{admin
      ? (ar ? "تقديرات المعاينة بدأت من الصورة المرجعية وفئات الأسعار. لا يوجد تطابق موثّق مع ملفي DWG أو سجل بيع." : "Preview estimates were initialized from the reference image and pricing tiers. No DWG or sale record match is verified.")
      : (ar ? "المساحات والأسعار المنشورة حاليًا. الرسم مرجعي." : "Areas and current published prices. The drawing is a reference, not a certified survey.")}</p>
    <div className="my-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {tierColors.map((color, i) => {
        const tier = i + 1;
        const rows = plots.filter((row) => row.tier === tier);
        const total = residentialTotals(rows);
        return <div key={tier} className="rounded-xl border p-3" style={{ borderTop: "6px solid " + color }}>
          <p className="font-bold">{ar ? "الفئة" : "Tier"} {tier} · {rows.length}</p>
          <p>{fmt(residentialPlots.find((row) => row.tier === tier)!.rate)} {ar ? "ر.س/م² (الفئة المرجعية)" : "SAR/m² (reference tier)"}</p>
          <p>{fmt(total.area / 100)} {ar ? "م²" : "m²"} · {fmt(total.price / 100)} {ar ? "ر.س" : "SAR"}</p>
        </div>;
      })}
    </div>
    <p className="rounded-xl bg-[#042A46] p-4 font-semibold text-white">{ar ? "إجمالي القطع الـ71 المنشورة" : "Current totals for 71 published plots"} · {fmt(current.area / 100)} {ar ? "م²" : "m²"} · {fmt(current.price / 100)} {ar ? "ر.س" : "SAR"}</p>
    {admin && <p className="my-3 rounded-xl bg-amber-50 p-3 text-amber-950">
      {ar ? "الإجماليات السابقة أعلى بـ" : "Earlier totals exceed these sums by"} {fmt(areaGap, 3)} {ar ? "م² و" : "m² and"} {fmt(priceGap)} {ar ? "ر.س. فرق مجموع البلوك 4 عن رقمه المطبوع" : "SAR. Block 4 differs from its printed subtotal by"} {fmt(Math.round((blocks[3].reported - blocks[3].calculated) * 100) / 100)} {ar ? "م²." : "m²."}
    </p>}
    {admin && <p className="mb-3">بلدي، مخطط 722 ج / س. المساحات المحسوبة في المستكشف بالمتر المربع: {dohaReviewRows.filter((row) => row.baladyCalculatedArea !== null).map((row) => `القطعة ${row.number}: ${fmt(row.baladyCalculatedArea!)} (المرجع ${fmt(row.sourceArea)})`).join("، ")}. حقل المساحة الرسمية ورقم البلوك فارغان في العينات.</p>}
    {admin && <p className="mb-3"><Link className="underline" href="/admin/pricing/reconciliation">تنزيل سجل المطابقة CSV</Link> · <Link className="underline" href="/admin/pricing/cards">مولد البطاقات المبدئية</Link></p>}
    <div className="max-h-96 overflow-auto">
      <table className="w-full text-sm"><thead><tr>{(ar ? ["القطعة","البلوك","الفئة","المساحة (م²)","السعر (ر.س)"] : ["Plot","Block","Tier","Area (m²)","Price (SAR)"]).map((label)=><th className="p-2 text-start" scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody>{plots.map((row)=><tr key={row.number} className="border-t border-stone">
        <th scope="row" className="p-2 text-start">{admin ? <Link className="underline" href={"/admin?section=plots&id=" + dohaDraftId(row.number)}>{row.number}</Link> : row.number}</th>
        <td>{row.block}</td><td>{row.tier}</td><td>{fmt(row.area)}</td><td>{fmt(row.priceHalalas / 100)}</td>
      </tr>)}</tbody></table>
    </div>
  </details>;
}
