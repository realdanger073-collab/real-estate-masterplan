"use client";

import { useActionState } from "react";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { adminAuthButtonClass, adminAuthInputClass } from "@/components/AdminAuthCard";
import { startAdminTotp, verifyAdminTotp } from "./actions";

type FactorOption = { id: string; label: string };

export function TotpForm({ factors }: { factors: FactorOption[] }) {
  const [state, action] = useActionState(verifyAdminTotp, {});
  return (
    <form action={action} className="mt-5 space-y-4">
      {factors.length === 1 ? <input type="hidden" name="factorId" value={factors[0].id} /> :
        <label className="block text-sm font-medium">عامل التحقق
          <select name="factorId" className={adminAuthInputClass}>
            {factors.map((factor) => <option key={factor.id} value={factor.id}>{factor.label}</option>)}
          </select>
        </label>}
      <label className="block text-sm font-medium">رمز التحقق
        <input name="code" dir="ltr" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9٠-٩۰-۹]{6}"
          maxLength={6} required className={adminAuthInputClass} aria-invalid={Boolean(state.error)} />
      </label>
      {state.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
      <AdminSubmitButton label="تحقّق" pendingLabel="جارٍ التحقق…" className={adminAuthButtonClass} />
    </form>
  );
}

export function TotpEnrollment() {
  const [state, action] = useActionState(startAdminTotp, {});
  if (state.factorId) {
    return <>
      <p className="mt-4 text-sm text-ink-soft">امسح الرمز بتطبيق المصادقة أو أدخل المفتاح يدويًا، ثم أدخل رمز التحقق.</p>
      <img src={state.qrCode} alt="رمز إضافة الحساب في تطبيق المصادقة" width={180} height={180} className="mx-auto mt-4" />
      <p className="mt-3 text-sm">المفتاح اليدوي <code dir="ltr" className="block break-all">{state.secret}</code></p>
      <TotpForm factors={[{ id: state.factorId, label: "عوايد" }]} />
    </>;
  }
  return (
    <form action={action} className="mt-5 space-y-3">
      <p className="text-sm text-ink-soft">اربط حساب الإدارة بتطبيق مصادقة يولّد رموزًا مؤقتة.</p>
      {state.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
      <AdminSubmitButton label="إعداد تطبيق المصادقة" pendingLabel="جارٍ إعداد الرمز…" className={adminAuthButtonClass} />
    </form>
  );
}
