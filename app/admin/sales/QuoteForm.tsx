"use client";

import { useState, type ReactNode } from "react";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { parseQuoteRate, quoteRateFields, quoteTotals } from "@/lib/quote-rates";
import { createQuote } from "./actions";

const money = new Intl.NumberFormat("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function QuoteForm({ children, prices, defaults, isAdmin }: {
  children: ReactNode;
  isAdmin: boolean;
  prices: Record<string, number>;
  defaults: { brokerage: number | null; vat: number | null; transfer: number | null };
}) {
  const [totals, setTotals] = useState<ReturnType<typeof quoteTotals> | null>(null);

  function refresh(form: HTMLFormElement) {
    const values = new FormData(form);
    const brokerage = parseQuoteRate(values.get("brokerage"));
    const vat = parseQuoteRate(values.get("vat"));
    const transfer = parseQuoteRate(values.get("transfer"));
    const selected = values.getAll("plot").map((id) => prices[String(id)]);
    setTotals(!selected.length || brokerage === null || vat === null || transfer === null
      ? null : quoteTotals(selected, { brokerage, vat, transfer }));
  }

  return (
    <form action={createQuote} onChange={(event) => refresh(event.currentTarget)} className="space-y-4 rounded-xl border p-5">
      {children}
      <fieldset className="grid gap-3 rounded-lg border p-4 sm:grid-cols-3">
        <legend className="px-2 font-bold">النسب المستخدمة في هذا العرض</legend>
        <p className="text-sm sm:col-span-3">أدخل النسب المعتمدة لهذا العرض. أدخل صفرًا للرسم الذي لا ينطبق. {!isAdmin && "لا تتجاوز النسب المحددة من الإدارة."}</p>
        {quoteRateFields.map(({ key, label, basis }) => (
          <label key={key}>{label} (%)
            <input name={key} type="number" required min={0} max={isAdmin ? 100 : defaults[key] ?? 0} step="0.01" disabled={!isAdmin && defaults[key] === null}
              defaultValue={defaults[key] ?? ""} className="block w-full rounded border p-2" />
            <span className="text-sm">يُحتسب من {basis}</span>
          </label>
        ))}
        <dl aria-live="polite" className="grid gap-2 sm:col-span-3">
          {totals && ([["subtotal", "قيمة الأراضي"], ...quoteRateFields.map(({ key, label }) => [key, label] as const), ["total", "الإجمالي"]] as const)
            .map(([key, label]) => <div key={key} className="flex justify-between"><dt>{label}</dt><dd>{money.format(totals[key])} ر.س</dd></div>)}
        </dl>
      </fieldset>
      <AdminSubmitButton label="إصدار العرض" pendingLabel="جارٍ إصدار العرض…" className="rounded-lg bg-ink p-3 text-white" />
    </form>
  );
}
