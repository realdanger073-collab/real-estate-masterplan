import { AdminAuthCard, adminAuthButtonClass, adminAuthInputClass } from "@/components/AdminAuthCard";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { requireRecoveryIdentity } from "@/lib/supabase/recovery";
import { updateAdminPassword } from "../recovery-actions";

export default async function ResetPasswordPage({ searchParams }: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireRecoveryIdentity();
  const { error } = await searchParams;
  return (
    <AdminAuthCard title="تعيين كلمة مرور جديدة">
      <p id="password-instructions" className="mt-2 text-sm text-ink-soft">استخدم كلمة مرور بين 12 و72 حرفًا.</p>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {error === "password" ? "تحقق من طول كلمة المرور وتطابق الحقلين." : "تعذر حفظ كلمة المرور. اختر كلمة مرور مختلفة وحاول مجددًا."}
        </p>
      )}
      <form action={updateAdminPassword} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          كلمة المرور الجديدة
          <input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} aria-describedby="password-instructions" required className={adminAuthInputClass} />
        </label>
        <label className="block text-sm font-medium">
          تأكيد كلمة المرور
          <input name="confirm-password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required className={adminAuthInputClass} />
        </label>
        <AdminSubmitButton label="حفظ كلمة المرور" pendingLabel="جارٍ الحفظ…" className={adminAuthButtonClass} />
      </form>
    </AdminAuthCard>
  );
}
