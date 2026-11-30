"use client";

export function PrintProperty({ ar }: { ar: boolean }) {
  return <button type="button" className="rounded-full bg-ink px-6 py-3 font-bold text-white print:hidden" onClick={() => window.print()}>
    {ar ? "طباعة أو حفظ PDF" : "Print or save as PDF"}
  </button>;
}
