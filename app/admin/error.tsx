"use client";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-2xl flex-col items-start justify-center px-5 py-12" dir="rtl">
      <h1 className="text-2xl font-bold">تعذر إكمال العملية</h1>
      <p className="mt-3 text-sm text-ink-soft">حدث خطأ أثناء تحميل لوحة الإدارة أو تنفيذ الطلب. لم نعرض تفاصيل تقنية أو بيانات حساسة.</p>
      <button type="button" onClick={() => reset()} className="mt-5 rounded-xl bg-ink px-5 py-3 font-semibold text-white">إعادة المحاولة</button>
    </main>
  );
}
