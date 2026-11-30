"use client";

import { createContext, useContext, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

const MutationPending = createContext(false);

export function AdminMutationForm({ action, children, className, id, resetOnSuccess = false }: {
  action: (data: FormData) => Promise<void>;
  children: ReactNode;
  className?: string;
  id?: string;
  resetOnSuccess?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  const [formGeneration, setFormGeneration] = useState(0);
  const locked = useRef(false);
  const [ready, setReady] = useState(false);
  // Prevent a native post before the client can display the action result.
  useEffect(() => setReady(true), []);

  return (
    <form key={formGeneration} id={id} action={action} className={className} aria-busy={pending} onSubmit={(event) => {
      event.preventDefault();
      if (locked.current) return;
      const form = event.currentTarget;
      const data = new FormData(form);
      locked.current = true;
      setFailed(false);
      try { sessionStorage.removeItem("awaed-admin-saved-at"); } catch { /* Storage may be disabled. */ }
      window.dispatchEvent(new Event("awaed-admin-saving"));
      startTransition(async () => {
        try {
          await action(data);
          if (resetOnSuccess) setFormGeneration((generation) => generation + 1);
          try { sessionStorage.setItem("awaed-admin-saved-at", String(Date.now())); } catch { /* Storage may be disabled. */ }
          window.dispatchEvent(new Event("awaed-admin-saved"));
        } catch {
          setFailed(true);
        } finally {
          locked.current = false;
        }
      });
    }}>
      <MutationPending.Provider value={!ready || pending}>{children}</MutationPending.Provider>
      {failed && (
        <p role="alert" className="col-span-full basis-full rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
          تعذر إكمال العملية. تحقق من البيانات ثم حاول مجددًا.
        </p>
      )}
    </form>
  );
}

export function AdminSubmitButton({
  label,
  pendingLabel = "جارٍ الحفظ…",
  className,
}: {
  label: string;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending: formPending } = useFormStatus();
  const mutationPending = useContext(MutationPending);
  const pending = formPending || mutationPending;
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
  const { pending: formPending } = useFormStatus();
  const mutationPending = useContext(MutationPending);
  const pending = formPending || mutationPending;
  const dialog = useRef<HTMLDialogElement>(null);
  const submitForm = useRef<HTMLFormElement | null>(null);
  return (
    <>
      <button
      type="button"
      disabled={pending}
      aria-disabled={pending}
      aria-busy={pending}
      className={`${className ?? ""} disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea`}
      onClick={(event) => {
        if (pending) return;
        submitForm.current = event.currentTarget.form;
        dialog.current?.showModal();
      }}
    >
      <span aria-live="polite" aria-atomic="true">{pending ? "جارٍ التنفيذ…" : label}</span>
      </button>
      <dialog ref={dialog} aria-label={label} className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-stone bg-white p-5 text-ink shadow-xl backdrop:bg-ink/50">
        <p className="text-lg font-bold">{label}</p>
        <p className="mt-2 text-sm text-ink-soft">{confirmation}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className="rounded-lg border border-stone px-4 py-2 text-sm font-semibold">إلغاء</button>
          <button type="button" onClick={() => {
            dialog.current?.close();
            submitForm.current?.requestSubmit();
          }} className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white">تأكيد الحذف</button>
        </div>
      </dialog>
    </>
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
