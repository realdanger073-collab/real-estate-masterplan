import Link from "next/link";
import { signIn } from "../actions";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { AdminAuthCard, adminAuthButtonClass, adminAuthInputClass } from "@/components/AdminAuthCard";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  const { error, updated } = await searchParams;
  const messages: Record<string, string> = {
    "missing-fields": "أدخل البريد الإلكتروني وكلمة المرور.",
    "invalid-credentials": "بيانات الدخول غير صحيحة.",
    "email-not-confirmed": "فعّل البريد الإلكتروني لحساب الإدارة ثم حاول مجددًا.",
    "not-authorized": "هذا الحساب غير مصرح له بدخول لوحة الإدارة.",
    configuration: "إعدادات الاتصال بقاعدة البيانات غير مكتملة في Cloudflare. راجع متغيرات Supabase ثم أعد النشر.",
    connection: "تعذر الاتصال بخدمة تسجيل الدخول. تحقق من رابط Supabase ومفتاح Anon في إعدادات Cloudflare.",
    database: "تعذر قراءة صلاحيات حساب الإدارة. تحقق من جداول وسياسات قاعدة البيانات في Supabase.",
    "rate-limited": "تم تجاوز عدد محاولات الدخول المسموح. انتظر 15 دقيقة ثم حاول مجددًا.",
    "temporarily-unavailable": "خدمة التحقق الأمني غير متاحة حاليًا. حاول لاحقًا.",
  };

  return (
    <AdminAuthCard title="تسجيل دخول الإدارة">
        <p className="mt-2 text-center text-sm text-[#456074]">الدخول مخصص لحسابات الإدارة المعتمدة فقط.</p>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{messages[error] ?? "تعذر تسجيل الدخول."}</p>}
        {updated === "1" && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">تم حفظ كلمة المرور. سجّل دخولك بكلمة المرور الجديدة.</p>}
        <form action={signIn} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-[#042A46]">
            البريد الإلكتروني
            <input name="email" type="email" autoComplete="username" required className={adminAuthInputClass} />
          </label>
          <label className="block text-sm font-medium text-[#042A46]">
            كلمة المرور
            <input name="password" type="password" autoComplete="current-password" required className={adminAuthInputClass} />
          </label>
          <AdminSubmitButton label="دخول" pendingLabel="جارٍ التحقق…" className={adminAuthButtonClass} />
        </form>
      <Link href="/admin/forgot-password" className="mt-5 block text-center text-sm text-sea underline">نسيت كلمة المرور؟</Link>
    </AdminAuthCard>
  );
}
