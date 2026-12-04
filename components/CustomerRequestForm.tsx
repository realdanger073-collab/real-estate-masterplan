"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createCustomerRequest } from "@/app/actions/customer-requests";
import { demandProjects, partnershipTypes, type DemandProject } from "@/lib/lead-options";
import type { Locale } from "@/lib/i18n";

import { trackAwaedEvent } from "@/components/WebsiteAnalytics";
import { useLeadMessage } from "@/lib/use-lead-message";
import { primarySalesPhone, salesWhatsAppUrl } from "@/lib/sales-contacts";

const input = "mt-1 block w-full rounded border border-ink/25 bg-white px-3 py-2 text-ink";

export function CustomerRequestForm({ locale, project, plotId, plotNumber }: { locale: Locale; project?: DemandProject; plotId?: string; plotNumber?: number }) {
  const ar = locale === "ar";
  const subject = project ? demandProjects[project][locale] : "";
  const target = subject + (plotNumber ? (ar ? " — القطعة رقم " : " — plot ") + plotNumber : "");
  const preparedMessage = project
    ? (ar ? "السلام عليكم، أرغب في تسجيل رغبة شراء في مشروع " + target + "، وأود معرفة تفاصيل الطرح والتوفر والأسعار. شكرًا لكم." : "Hello, I would like to register purchase interest in " + target + " and learn about availability and pricing. Thank you.")
    : (ar ? "السلام عليكم، أرغب في الاستفسار عن إمكانية الشراكة مع عوايد العقارية لتطوير أو تسويق أرض. أرجو التواصل معي لمعرفة التفاصيل." : "Hello, I would like to discuss a land development or marketing partnership with Awaed Real Estate. Please contact me with further details.");
  const lead = useLeadMessage(locale, preparedMessage, 1000);
  const [savedMessage, setSavedMessage] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [area, setArea] = useState("");
  const [partnershipType, setPartnershipType] = useState("development");
  const [phoneMissing, setPhoneMissing] = useState(false);
  const [result, action, pending] = useActionState(async (previous: Parameters<typeof createCustomerRequest>[0], form: FormData) => {
    const notes = String(form.get("notes") ?? "").trim() || lead.initial;
    form.set("notes", notes);
    const type = String(form.get("type") ?? "") as keyof typeof partnershipTypes;
    const context = project ? (ar ? "رغبة شراء — " : "Purchase interest — ") + target
      : [ar ? "طلب شراكة عقارية" : "Real estate partnership request",
          (ar ? "موقع الأرض: " : "Land location: ") + String(form.get("location") ?? ""),
          (ar ? "المساحة: " : "Area: ") + String(form.get("area") ?? "") + " m²",
          (ar ? "نوع الشراكة: " : "Partnership type: ") + (partnershipTypes[type]?.[locale] ?? "")].join("\n");
    const next = await createCustomerRequest(previous, form);
    if (next === "success" || next === "success_whatsapp") setSavedMessage(context + "\n\n" + notes);
    return next;
  }, "idle");
  const tracked = useRef(false);
  const saved = result === "success" || result === "success_whatsapp";
  const whatsappUrl = salesWhatsAppUrl(primarySalesPhone, savedMessage);
  useEffect(() => {
    if (project && saved && !tracked.current) {
      tracked.current = true;
      trackAwaedEvent("awaed_generate_lead");
    }
  }, [project, saved]);
  useEffect(() => {
    if (result === "success_whatsapp" && savedMessage) {
      trackAwaedEvent("awaed_whatsapp_click");
      window.location.assign(whatsappUrl);
    }
  }, [result, whatsappUrl, savedMessage]);
  const [submissionId, setSubmissionId] = useState("");
  useEffect(() => setSubmissionId((id) => id || crypto.randomUUID()), []);
  return (
    <form action={action} className="mt-5 grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="submission_id" value={submissionId} />
      {plotId && <input type="hidden" name="plot_id" value={plotId} />}
      <input type="hidden" name="category" value={project ? "interest" : "partnership"} />
      {project && <input type="hidden" name="project" value={project} />}
      <div className="sr-only" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label>{ar ? (project ? "اسم العميل" : "اسم المالك") : (project ? "Your name" : "Owner name")}<input name="name" value={lead.name} readOnly={!lead.ready} onChange={event => lead.updateName(event.target.value)} required minLength={2} maxLength={120} autoComplete="name" className={input} /></label>
      <label>{ar ? "رقم الجوال" : "Mobile number"}<input name="phone" value={phone} readOnly={!lead.ready} onInvalid={() => setPhoneMissing(!phone.trim())} onChange={event => { setPhone(event.target.value); setPhoneMissing(false); }} placeholder="05XXXXXXXX" required type="tel" autoComplete="tel" maxLength={30} dir="ltr" className={input} />{phoneMissing && <span className="text-xs text-red-700">{ar ? "فضلاً أدخل رقم الجوال." : "Please enter your mobile number."}</span>}</label>
      <label>{ar ? "البريد الإلكتروني (اختياري)" : "Email (optional)"}<input name="email" value={email} readOnly={!lead.ready} onChange={event => setEmail(event.target.value)} type="email" maxLength={254} autoComplete="email" dir="ltr" className={input} /></label>
      {!project && <>
        <label>{ar ? "موقع الأرض" : "Land location"}<input name="location" value={location} onChange={event => setLocation(event.target.value)} required minLength={2} maxLength={240} className={input} /></label>
        <label>{ar ? "مساحة الأرض (م²)" : "Land area (m²)"}<input name="area" value={area} onChange={event => setArea(event.target.value)} required type="number" step="any" min={0.01} max={1e9} className={input} /></label>
        <label>{ar ? "نوع الشراكة" : "Partnership type"}<select name="type" value={partnershipType} onChange={event => setPartnershipType(event.target.value)} className={input}>{Object.entries(partnershipTypes).map(([key, label]) => <option key={key} value={key}>{label[locale]}</option>)}</select></label>
      </>}
      <label className="sm:col-span-2">{ar ? "رسالة الطلب (يمكنك تعديلها)" : "Request message (editable)"}<textarea name="notes" value={lead.draft} readOnly={!lead.ready} onChange={event => lead.setDraft(event.target.value)} maxLength={1000} rows={6} className={input} disabled={pending || saved} /></label>
      <p className="text-sm sm:col-span-2">{ar ? "نستخدم بياناتك للتواصل بخصوص هذا الطلب." : "We use your details to follow up on this request."}</p>
      <button disabled={pending || !lead.ready || !submissionId || saved} className="rounded bg-brass px-5 py-2 font-semibold text-ink disabled:opacity-50">
        {pending ? (ar ? "جارٍ الإرسال…" : "Sending…") : project ? (ar ? "تسجيل رغبة الشراء" : "Register purchase interest") : (ar ? "إرسال طلب الشراكة" : "Submit partnership request")}
      </button>
      <button type="submit" name="channel" value="whatsapp" disabled={pending || !lead.ready || !submissionId || saved} className="rounded bg-[#16734A] px-5 py-2 font-semibold text-white disabled:opacity-50">{ar ? "واتساب — تواصل مع المبيعات" : "WhatsApp — contact sales"}</button>
      {result !== "idle" && <p role={saved ? "status" : "alert"} className="sm:col-span-2">{saved ? (ar ? "تم تسجيل طلبك." : "Your request was received.") : (ar ? "تعذر تسجيل الطلب. تحقق من الحقول وحاول مجددًا." : "We could not submit your request. Check the fields and try again.")}</p>}
      {saved && savedMessage && <a href={whatsappUrl} className="sm:col-span-2 font-semibold underline">{ar ? "متابعة إلى واتساب" : "Continue to WhatsApp"}</a>}
    </form>
  );
}
