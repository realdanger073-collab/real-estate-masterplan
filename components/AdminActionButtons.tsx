"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

export function AdminSubmitButton({
  label,
  pendingLabel = "جارٍ الحفظ…",
  className,
}: {
  label: string;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} aria-busy={pending} className={`${className ?? ""} disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea`}>
      <span aria-live="polite" aria-atomic="true">{pending ? pendingLabel : label}</span>
    </button>
  );
}


export function ConfirmSubmitButton({
  label,
  confirmation,
  className,
}: {
  label: string;
  confirmation: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="button"
      disabled={pending}
      aria-disabled={pending}
      aria-busy={pending}
      className={`${className ?? ""} disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea`}
      onClick={(event) => {
        if (!pending && window.confirm(confirmation)) event.currentTarget.form?.requestSubmit();
      }}
    >
      <span aria-live="polite" aria-atomic="true">{pending ? "جارٍ التنفيذ…" : label}</span>
    </button>
  );
}

export function CopyValueButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const field = document.createElement("textarea");
        field.value = value;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const succeeded = document.execCommand("copy");
        field.remove();
        if (!succeeded) throw new Error("Copy unavailable");
      }
      setCopyFailed(false);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  }
  return (
    <button type="button" onClick={copy} className="rounded-md border border-ink/20 px-2 py-1 text-xs font-medium hover:bg-stone" aria-label={`نسخ ${label}`}>
      <span aria-live="polite" aria-atomic="true">{copied ? "تم النسخ" : copyFailed ? "تعذر النسخ" : `نسخ ${label}`}</span>
    </button>
  );
}
