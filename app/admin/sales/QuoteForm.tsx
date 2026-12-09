"use client";

import { useState, type ReactNode } from "react";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { approvedQuoteRates, approvedQuoteTotals, quoteRateFields } from "@/lib/quote-rates";
import { createQuote } from "./actions";

const money = new Intl.NumberFormat("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function QuoteForm({ children, prices }: {
  children: ReactNode;
  prices: Record<string, number>;
}) {
  const [totals, setTotals] = useState<ReturnType<typeof approvedQuoteTotals> | null>(null);

  function refresh(form: HTMLFormElement) {
    const values = new FormData(form);
    const selected = values.getAll("plot").map((id) => prices[String(id)]);
    setTotals(!selected.length || selected.some(price => !Number.isFinite(price)) ? null : approvedQuoteTotals(selected));
  }

  return (
    <form action={createQuote} onChange={(event) => refresh(event.currentTarget)} className="space-y-4 rounded-xl border p-5">
      {children}
      <fieldset className="grid gap-3 rounded-lg border p-4 sm:grid-cols-3">
        <legend className="px-2 font-bold">النسب المستخدمة في هذا العرض</legend>
        <p className="text-sm sm:col-span-3">النسب ثابتة لجميع المشاريع: السعي ٢٫٥٪ والتصرفات العقارية ٥٪ من قيمة العقار، دون إضافة ضريبة على السعي إلى العرض.</p>
        {quoteRateFields.filter(({key})=>key!=="vat").map(({key,label})=><div key={key} className="rounded-lg border p-3"><span>{label}</span><strong className="block" dir="ltr">{approvedQuoteRates[key]}%</strong><span className="text-sm">من قيمة العقار</span></div>)}
        <dl aria-live="polite" className="grid gap-2 sm:col-span-3">
          {totals && ([["subtotal", "قيمة الأراضي"], ...quoteRateFields.filter(({key})=>key!=="vat").map(({ key, label }) => [key, label] as const), ["total", "الإجمالي"]] as const)
            .map(([key, label]) => <div key={key} className="flex justify-between"><dt>{label}</dt><dd>{money.format(totals[key])} ر.س</dd></div>)}
        </dl>
      </fieldset>
      <AdminSubmitButton label="إصدار العرض" pendingLabel="جارٍ إصدار العرض…" className="rounded-lg bg-ink p-3 text-white" />
    </form>
  );
}
