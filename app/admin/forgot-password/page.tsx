import Link from "next/link";
import { AdminAuthCard, adminAuthButtonClass, adminAuthInputClass } from "@/components/AdminAuthCard";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { requestAdminPasswordReset } from "../recovery-actions";

const errors: Record<string, string> = {
  email: "أدخل عنوان بريد إلكتروني صحيحًا.",
  "invalid-link": "رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.",
  "try-later": "تعذر طلب رابط جديد الآن. حاول بعد قليل.",
};

export default async function ForgotPasswordPage({ searchParams }: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const { error, sent } = await searchParams;
  return (
    <AdminAuthCard title="استعادة كلمة المرور">
      <p className="mt-2 text-sm text-ink-soft">أدخل بريد حساب الإدارة أو المبيعات. افتح الرابط الذي يصلك في المتصفح نفسه.</p>
      {sent === "1" && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">إذا كان البريد مرتبطًا بحساب، فسيصلك رابط الاستعادة.</p>}
      {error && errors[error] && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{errors[error]}</p>}
      <form action={requestAdminPasswordReset} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          البريد الإلكتروني
          <input name="email" type="email" autoComplete="email" required maxLength={254} className={adminAuthInputClass} />
        </label>
        <AdminSubmitButton label="إرسال رابط الاستعادة" pendingLabel="جارٍ الإرسال…" className={adminAuthButtonClass} />
      </form>
      <Link href="/admin/login" className="mt-5 block text-center text-sm text-sea underline">العودة إلى تسجيل الدخول</Link>
    </AdminAuthCard>
  );
}
