import Image from "next/image";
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
      <section className="w-full rounded-3xl border border-[#DCE5EB] bg-white p-7 shadow-[0_18px_55px_rgba(4,42,70,0.10)]">
        <Image src="/awaed-logo.svg" alt="شعار عوايد" width={76} height={90} className="mx-auto mb-5 h-[82px] w-auto object-contain" priority />
        <p className="text-center text-xs font-semibold tracking-[0.18em] text-[#A98500]">AWAED · ADMIN</p>
        <h1 className="mt-2 text-center text-2xl font-bold text-[#042A46]">تسجيل دخول الإدارة</h1>
        <p className="mt-2 text-center text-sm text-[#456074]">الدخول مخصص لحسابات الإدارة المعتمدة فقط.</p>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{messages[error] ?? "تعذر تسجيل الدخول."}</p>}
        <form action={signIn} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-[#042A46]">
            البريد الإلكتروني
            <input name="email" type="email" autoComplete="username" required className="mt-1 w-full rounded-xl border border-[#C9D7E1] px-3 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7CE1C]" />
          </label>
          <label className="block text-sm font-medium text-[#042A46]">
            كلمة المرور
            <input name="password" type="password" autoComplete="current-password" required className="mt-1 w-full rounded-xl border border-[#C9D7E1] px-3 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7CE1C]" />
          </label>
          <AdminSubmitButton label="دخول" pendingLabel="جارٍ التحقق…" className="w-full rounded-xl bg-[#042A46] px-4 py-3 font-semibold text-white transition-colors hover:bg-[#174D70]" />
        </form>
      </section>
    </main>
  );
}
