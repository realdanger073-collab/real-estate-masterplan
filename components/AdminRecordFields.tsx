import type { InputHTMLAttributes, ReactNode } from "react";

export const recordInput = "mt-1 block w-full rounded border border-ink/20 bg-white px-3 py-2";

export function RecordField({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label>{label}<input {...props} className={recordInput} /></label>;
}

export function RecordNote({ label, name, value, maxLength = 1200 }: { label: string; name: string; value?: string; maxLength?: number }) {
  return <label className="sm:col-span-2">{label}<textarea name={name} defaultValue={value} maxLength={maxLength} className={recordInput} rows={3} /></label>;
}

export function RecordCard({ title, children }: { title: string; children: ReactNode }) {
  return <details className="rounded-xl border bg-white p-5"><summary className="cursor-pointer font-bold">{title}</summary>{children}</details>;
}
