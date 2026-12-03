"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createCustomerRequest } from "@/app/actions/customer-requests";
import { partnershipTypes, type DemandProject } from "@/lib/lead-options";
import type { Locale } from "@/lib/i18n";

import { trackAwaedEvent } from "@/components/WebsiteAnalytics";

const input = "mt-1 block w-full rounded border border-ink/25 bg-white px-3 py-2 text-ink";

export function CustomerRequestForm({ locale, project, plotId }: { locale: Locale; project?: DemandProject; plotId?: string }) {
  const [result, action, pending] = useActionState(createCustomerRequest, "idle");
  const ar = locale === "ar";
  const tracked = useRef(false);
  useEffect(() => {
    if (project && result === "success" && !tracked.current) {
      tracked.current = true;
      trackAwaedEvent("awaed_purchase_interest");
    }
  }, [project, result]);
  const [submissionId, setSubmissionId] = useState("");
  useEffect(() => setSubmissionId((id) => id || crypto.randomUUID()), []);
  return (
    <form action={action} className="mt-5 grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="submission_id" value={submissionId} />
      {plotId && <input type="hidden" name="plot_id" value={plotId} />}
      <input type="hidden" name="category" value={project ? "interest" : "partnership"} />
      {project && <input type="hidden" name="project" value={project} />}
      <div className="sr-only" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label>{ar ? (project ? "اسم العميل" : "اسم المالك") : (project ? "Your name" : "Owner name")}<input name="name" required minLength={2} maxLength={120} autoComplete="name" className={input} /></label>
      <label>{ar ? "رقم الجوال" : "Mobile number"}<input name="phone" required type="tel" autoComplete="tel" maxLength={30} dir="ltr" className={input} /></label>
      <label>{ar ? "البريد الإلكتروني (اختياري)" : "Email (optional)"}<input name="email" type="email" maxLength={254} autoComplete="email" dir="ltr" className={input} /></label>
      {!project && <>
        <label>{ar ? "موقع الأرض" : "Land location"}<input name="location" required minLength={2} maxLength={240} className={input} /></label>
        <label>{ar ? "مساحة الأرض (م²)" : "Land area (m²)"}<input name="area" required type="number" step="any" min={0.01} max={1e9} className={input} /></label>
        <label>{ar ? "نوع الشراكة" : "Partnership type"}<select name="type" className={input}>{Object.entries(partnershipTypes).map(([key, label]) => <option key={key} value={key}>{label[locale]}</option>)}</select></label>
      </>}
      <label className="sm:col-span-2">{ar ? "ملاحظات إضافية" : "Additional notes"}<textarea name="notes" maxLength={1000} rows={3} className={input} /></label>
      <p className="text-sm sm:col-span-2">{ar ? "نستخدم بياناتك للتواصل بخصوص هذا الطلب." : "We use your details to follow up on this request."}</p>
      <button disabled={pending || !submissionId || result === "success"} className="rounded bg-brass px-5 py-2 font-semibold text-ink disabled:opacity-50">
        {pending ? (ar ? "جارٍ الإرسال…" : "Sending…") : project ? (ar ? "تسجيل رغبة الشراء" : "Register purchase interest") : (ar ? "إرسال طلب الشراكة" : "Submit partnership request")}
      </button>
      {result !== "idle" && <p role={result === "success" ? "status" : "alert"} className="sm:col-span-2">{result === "success" ? (ar ? "تم تسجيل طلبك." : "Your request was received.") : (ar ? "تعذر تسجيل الطلب. تحقق من الحقول وحاول مجددًا." : "We could not submit your request. Check the fields and try again.")}</p>}
    </form>
  );
}
