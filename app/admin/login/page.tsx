import { signIn } from "../actions";
import { AdminSubmitButton } from "@/components/AdminActionButtons";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const messages: Record<string, string> = {
    "missing-fields": "أدخل البريد الإلكتروني وكلمة المرور.",
    "invalid-credentials": "بيانات الدخول غير صحيحة.",
    "not-authorized": "هذا الحساب غير مصرح له بدخول لوحة الإدارة.",
    configuration: "إعدادات الاتصال بقاعدة البيانات غير مكتملة في Cloudflare. راجع متغيرات Supabase ثم أعد النشر.",
    connection: "تعذر الاتصال بخدمة تسجيل الدخول. تحقق من رابط Supabase ومفتاح Anon في إعدادات Cloudflare.",
    database: "تعذر قراءة صلاحيات حساب الإدارة. تحقق من جداول وسياسات قاعدة البيانات في Supabase.",
    "rate-limited": "تم تجاوز عدد محاولات الدخول المسموح. انتظر 15 دقيقة ثم حاول مجددًا.",
    "temporarily-unavailable": "خدمة التحقق الأمني غير متاحة حاليًا. حاول لاحقًا.",
  };

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md items-center px-5 py-12">
      <section className="w-full rounded-3xl border border-ink/10 bg-white p-7 shadow-sm">
        <p className="text-sm font-semibold text-sea">REAL ESTATE · ADMIN</p>
        <h1 className="mt-2 text-2xl font-bold">تسجيل دخول الإدارة</h1>
        <p className="mt-2 text-sm text-ink-soft">الدخول مخصص لحسابات الإدارة المعتمدة فقط.</p>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{messages[error] ?? "تعذر تسجيل الدخول."}</p>}
        <form action={signIn} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            البريد الإلكتروني
            <input name="email" type="email" autoComplete="username" required className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea" />
          </label>
          <label className="block text-sm font-medium">
            كلمة المرور
            <input name="password" type="password" autoComplete="current-password" required className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-3" />
          </label>
          <AdminSubmitButton label="دخول" pendingLabel="جارٍ التحقق…" className="w-full rounded-xl bg-ink px-4 py-3 font-semibold text-white hover:bg-sea" />
        </form>
      </section>
    </main>
  );
}
