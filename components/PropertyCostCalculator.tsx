import { approvedQuoteRates, approvedQuoteTotals } from "@/lib/quote-rates";

export default function PropertyCostCalculator({ price, ar }: { price: number; ar: boolean }) {
  if (!Number.isFinite(price) || price <= 0) return null;
  const totals = approvedQuoteTotals([price]);
  const money = (n: number) => n.toLocaleString(ar ? "ar-SA" : "en-SA", { style: "currency", currency: "SAR" });
  const items = [[ar?"قيمة العقار":"Property value",totals.subtotal],[ar?"السعي ("+approvedQuoteRates.brokerage+"%)":"Brokerage ("+approvedQuoteRates.brokerage+"%)",totals.brokerage],[ar?"ضريبة التصرفات العقارية ("+approvedQuoteRates.transfer+"%)":"Real estate transaction tax ("+approvedQuoteRates.transfer+"%)",totals.transfer]] as const;
  return <section className="mt-6 grid gap-3 border-t pt-5">
    <h3 className="font-bold">{ar ? "حاسبة تكلفة الشراء" : "Purchase cost calculator"}</h3>
    <p className="text-sm">{ar ? "تُحتسب النسب من قيمة العقار فقط، دون إضافة ضريبة على السعي إلى هذا التقدير. الحسبة تقديرية وليست عرضًا ملزمًا." : "Both rates are calculated on the property value only. No additional VAT is added to the brokerage amount in this estimate. This is not a binding offer."}</p>
    <dl className="grid gap-2">{items.map(([label,value])=><div key={label} className="flex flex-wrap justify-between gap-2"><dt>{label}</dt><dd dir="ltr" className="font-semibold tabular-nums">{money(value)}</dd></div>)}</dl>
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F6F8FA] p-3"><span>{ar?"الإجمالي التقديري":"Estimated total"}</span><output dir="ltr" className="font-bold tabular-nums">{money(totals.total)}</output></div>
  </section>;
}
