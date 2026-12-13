"use client";

import { useState } from "react";

function rateFor(area: string, total: string) {
  if (!area || !total || Number(area) <= 0 || !Number.isFinite(Number(total))) return "";
  return String(Number((Number(total) / Number(area)).toFixed(2)));
}

function totalFor(area: string, rate: string) {
  if (!area || !rate || Number(area) <= 0 || Number(rate) < 0) return "";
  const result = Number(area) * Number(rate);
  return Number.isFinite(result) ? result.toFixed(2) : "";
}

export function PlotPricingFields({ initialArea, initialPrice, inputClass }: {
  initialArea?: number;
  initialPrice?: number | null;
  inputClass: string;
}) {
  const [area, setArea] = useState(initialArea == null ? "" : String(initialArea));
  const [total, setTotal] = useState(initialPrice == null ? "" : String(initialPrice));
  const [rate, setRate] = useState(() => rateFor(area, total));
  const fieldClass = "block min-w-0 space-y-1.5 text-sm font-semibold";

  return <>
    <label className={fieldClass}>
      <span>المساحة بالمتر المربع</span>
      <input name="area_m2" type="number" min="0.01" max="1000000" step="0.01" required className={inputClass} value={area} onChange={(event) => {
        const next = event.currentTarget.value;
        setArea(next);
        if (rate !== "") setTotal(totalFor(next, rate));
        else setRate(rateFor(next, total));
      }} />
    </label>
    <label className={fieldClass}>
      <span>سعر المتر المربع (ريال)</span>
      <input name="price_per_m2" type="number" min="0" max="999999999999.99" step="0.01" className={inputClass} value={rate} onChange={(event) => {
        const next = event.currentTarget.value;
        setRate(next);
        setTotal(totalFor(area, next));
      }} />
    </label>
    <label className={fieldClass}>
      <span>السعر بالريال السعودي (الإجمالي)</span>
      <input name="price" type="number" min="0" max="999999999999.99" step="0.01" className={inputClass} value={total} onChange={(event) => {
        const next = event.currentTarget.value;
        setTotal(next);
        setRate(rateFor(area, next));
      }} />
      <span className="block text-xs font-normal text-ink-soft">يُحسب تلقائيًا عند تغيير سعر المتر. تبقى قواعد اعتماد تخفيض السعر سارية.</span>
    </label>
  </>;
}
