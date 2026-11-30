"use client";
import { useState } from "react";

export default function PropertyCostCalculator({ price, ar }: { price: number; ar: boolean }) {
  const [rate, setRate] = useState("");
  const [fees, setFees] = useState("");
  const valid = rate !== "" && fees !== "" && Number.isFinite(Number(rate)) && Number(rate) >= 0 && Number(rate) <= 100 && Number.isFinite(Number(fees)) && Number(fees) >= 0;
  const total = price + price * Number(rate) / 100 + Number(fees);
  const money = (n: number) => n.toLocaleString(ar ? "ar-SA" : "en-SA", { style: "currency", currency: "SAR" });
  return <section className="mt-6 grid gap-3 border-t pt-5">
    <h3 className="font-bold">{ar ? "حاسبة تكلفة الشراء" : "Purchase cost calculator"}</h3>
    <p className="text-sm">{ar ? "أدخل النسبة والرسوم التي يتحملها المشتري بعد التحقق منها. الحسبة تقديرية وليست عرضًا ملزمًا." : "Enter verified buyer-paid rates and fees. This is an estimate, not a binding offer."}</p>
    <label className="grid gap-1 text-sm">{ar ? "نسبة الرسوم والضرائب (%)" : "Taxes and percentage fees (%)"}<input type="number" min="0" max="100" step="any" value={rate} onChange={e => setRate(e.target.value)} className="rounded-lg border p-2" /></label>
    <label className="grid gap-1 text-sm">{ar ? "رسوم إضافية ثابتة (ر.س)" : "Additional fixed fees (SAR)"}<input type="number" min="0" step="any" value={fees} onChange={e => setFees(e.target.value)} className="rounded-lg border p-2" /></label>
    <p className="text-sm">{ar ? "سعر الأرض: " : "Land price: "}{money(price)}</p>
    <output aria-live="polite" className="font-bold">{valid && Number.isFinite(total) ? money(total) : (ar ? "أدخل القيم لحساب الإجمالي" : "Enter values to calculate total")}</output>
  </section>;
}
