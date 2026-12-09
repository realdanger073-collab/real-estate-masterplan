export const quoteRateFields = [
  { key: "brokerage", label: "السعي", basis: "قيمة الأراضي" },
  { key: "vat", label: "ضريبة السعي", basis: "مبلغ السعي" },
  { key: "transfer", label: "ضريبة التصرفات العقارية", basis: "قيمة الأراضي" },
] as const;

export type QuoteRates = Record<(typeof quoteRateFields)[number]["key"], number>;

export function parseQuoteRate(value: unknown) {
  if (typeof value !== "string" || !/^\d{1,3}(?:\.\d{1,2})?$/.test(value.trim())) return null;
  const rate = Number(value);
  return rate <= 100 ? rate : null;
}

export function quoteTotals(prices: number[], rates: QuoteRates) {
  const subtotal = prices.reduce((sum, price) => sum + Math.round(price * 100), 0);
  const fee = (base: number, rate: number) => Math.round(base * Math.round(rate * 100) / 10000);
  const brokerage = fee(subtotal, rates.brokerage);
  const vat = fee(brokerage, rates.vat);
  const transfer = fee(subtotal, rates.transfer);
  return { subtotal: subtotal / 100, brokerage: brokerage / 100, vat: vat / 100,
    transfer: transfer / 100, total: (subtotal + brokerage + vat + transfer) / 100 };
}

/** Staff may lower configured rates per quote but may not exceed them. Missing configuration fails closed. */
export function staffQuoteRatesAllowed(rates: QuoteRates, limits: Record<keyof QuoteRates, number | null>) {
  return quoteRateFields.every(({key}) => limits[key] !== null && Number.isFinite(limits[key]) && rates[key] >= 0 && rates[key] <= limits[key]!);
}

/** Approved customer-facing purchase estimate; no extra VAT line is charged on brokerage. */
export const approvedQuoteRates: Readonly<QuoteRates> = Object.freeze({ brokerage: 2.5, vat: 0, transfer: 5 });
export function approvedQuoteTotals(prices: number[]) { return quoteTotals(prices, approvedQuoteRates); }
