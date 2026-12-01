import Link from "next/link";
import { dohaDraftId } from "@/lib/doha-draft-id";
import { calculated, reportedBlocks, reportedTotals, residentialPlots, residentialTotals, tierColors } from "@/lib/doha-residential";

export function DohaResidentialAudit({ locale, admin = false }: { locale: "ar" | "en"; admin?: boolean }) {
  const ar = locale === "ar";
  const fmt = (value: number, digits = 2) => value.toLocaleString(locale, { maximumFractionDigits: digits });
  const blocks = reportedBlocks.map((reported, index) => {
    const block = index + 1;
    return { block, reported, calculated: residentialTotals(residentialPlots.filter((plot) => plot.block === block)).area / 100 };
  });
  const areaGap = Math.round((reportedTotals.net_residential_area_m2 - calculated.area / 100) * 1000) / 1000;
  const priceGap = reportedTotals.estimated_total_sar - calculated.price / 100;
  return <details open={admin || undefined} className="rounded-2xl border border-stone bg-white p-5">
    <summary className="cursor-pointer font-bold">{ar ? "جدول القطع السكنية ومطابقة الإجماليات" : "Residential plot schedule and reconciliation"}</summary>
    <p className="my-3 text-sm text-ink-soft">{ar ? "المساحات من الصورة المرجعية والأسعار محسوبة من الفئات السابقة. لا يوجد تطابق موثّق مع ملفي DWG أو سجل بيع." : "Areas come from the reference image. Prices use the previously provided tiers. No DWG or sale record match is verified."}</p>
    <div className="my-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {tierColors.map((color, i) => {
        const tier = i + 1;
        const rows = residentialPlots.filter((row) => row.tier === tier);
        const total = residentialTotals(rows);
        return <div key={tier} className="rounded-xl border p-3" style={{ borderTop: "6px solid " + color }}>
          <p className="font-bold">{ar ? "الفئة" : "Tier"} {tier} · {rows.length}</p>
          <p>{fmt(rows[0].rate)} {ar ? "ر.س/م²" : "SAR/m²"}</p>
          <p>{fmt(total.area / 100)} {ar ? "م²" : "m²"} · {fmt(total.price / 100)} {ar ? "ر.س" : "SAR"}</p>
        </div>;
      })}
    </div>
    <p className="rounded-xl bg-[#042A46] p-4 font-semibold text-white">{ar ? "إجمالي القطع الـ71 من المساحات المدونة" : "Sum of 71 recorded plot areas"} · {fmt(calculated.area / 100)} {ar ? "م²" : "m²"} · {fmt(calculated.price / 100)} {ar ? "ر.س" : "SAR"}</p>
    <p className="my-3 rounded-xl bg-amber-50 p-3 text-amber-950">
      {ar ? "الإجماليات السابقة أعلى بـ" : "Earlier totals exceed these sums by"} {fmt(areaGap, 3)} {ar ? "م² و" : "m² and"} {fmt(priceGap)} {ar ? "ر.س. فرق مجموع البلوك 4 عن رقمه المطبوع" : "SAR. Block 4 differs from its printed subtotal by"} {fmt(Math.round((blocks[3].reported - blocks[3].calculated) * 100) / 100)} {ar ? "م²." : "m²."}
    </p>
    {admin && <p className="mb-3">بلدي، مخطط 722 ج / س: عينة 32 و34 سكنية. المساحة المحسوبة في المستكشف 722 و724 م² بالتتابع، مقابل 720 م² لكل منهما في المرجع. حقل المساحة الرسمية ورقم البلوك فارغان.</p>}
    {admin && <p className="mb-3"><Link className="underline" href="/admin/pricing/reconciliation">تنزيل سجل المطابقة CSV</Link> · <Link className="underline" href="/admin/pricing/cards">مولد البطاقات المبدئية</Link></p>}
    <div className="max-h-96 overflow-auto">
      <table className="w-full text-sm"><thead><tr>{(ar ? ["القطعة","البلوك","الفئة","المساحة (م²)","السعر المبدئي (ر.س)"] : ["Plot","Block","Tier","Area (m²)","Preliminary price (SAR)"]).map((label)=><th className="p-2 text-start" scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody>{residentialPlots.map((row)=><tr key={row.number} className="border-t border-stone">
        <th scope="row" className="p-2 text-start">{admin ? <Link className="underline" href={"/admin?section=plots&id=" + dohaDraftId(row.number)}>{row.number}</Link> : row.number}</th>
        <td>{row.block}</td><td>{row.tier}</td><td>{fmt(row.area)}</td><td>{fmt(row.priceHalalas / 100)}</td>
      </tr>)}</tbody></table>
    </div>
  </details>;
}
