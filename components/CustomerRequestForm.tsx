"use client";

import { attachLeadAttribution } from "@/lib/lead-attribution-client";
import { attachLeadTouch } from "@/lib/lead-touch-client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createCustomerRequest } from "@/app/actions/customer-requests";
import { demandProjects, partnershipTypes, type DemandProject } from "@/lib/lead-options";
import type { Locale } from "@/lib/i18n";

import { trackAwaedEvent } from "@/components/WebsiteAnalytics";
import { useLeadMessage } from "@/lib/use-lead-message";
import { primarySalesPhone, salesWhatsAppUrl } from "@/lib/sales-contacts";

const input = "mt-1 block w-full rounded border border-ink/25 bg-white px-3 py-2 text-ink";

export function CustomerRequestForm({ locale, project, plotId, plotNumber, featureLabel }: { locale: Locale; project?: DemandProject; plotId?: string; plotNumber?: number; featureLabel?: string }) {
  const ar = locale === "ar";
  const subject = project ? demandProjects[project][locale] : "";
  const target = subject + (plotNumber ? (ar ? " — القطعة رقم " : " — plot ") + plotNumber : "") + (featureLabel ? " - " + featureLabel : "");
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
    const savedNotes = featureLabel && !notes.includes(featureLabel) ? (featureLabel + "\n" + notes).slice(0, 1000) : notes;
    form.set("notes", savedNotes);
    const type = String(form.get("type") ?? "") as keyof typeof partnershipTypes;
    const context = project ? (ar ? "رغبة شراء — " : "Purchase interest — ") + target
      : [ar ? "طلب شراكة عقارية" : "Real estate partnership request",
          (ar ? "موقع الأرض: " : "Land location: ") + String(form.get("location") ?? ""),
          (ar ? "المساحة: " : "Area: ") + String(form.get("area") ?? "") + " m²",
          (ar ? "نوع الشراكة: " : "Partnership type: ") + (partnershipTypes[type]?.[locale] ?? "")].join("\n");
    attachLeadAttribution(form);
    attachLeadTouch(form);
    const next = await createCustomerRequest(previous, form);
    if (next === "success" || next === "success_whatsapp") setSavedMessage(context + "\n\n" + savedNotes);
    return next;
  }, "idle");
  const [submissionId, setSubmissionId] = useState("");
  const tracked = useRef(false);
  const saved = result === "success" || result === "success_whatsapp";
  const whatsappUrl = salesWhatsAppUrl(primarySalesPhone, savedMessage);
  useEffect(() => {
    if (saved && !tracked.current) {
      tracked.current = true;
      trackAwaedEvent("awaed_generate_lead", project ? "purchase_interest" : "partnership",true,submissionId);
    }
  }, [project, saved, submissionId]);
  useEffect(() => {
    if (result === "success_whatsapp" && savedMessage) {
      trackAwaedEvent("awaed_whatsapp_click");
      window.location.assign(whatsappUrl);
    }
  }, [result, whatsappUrl, savedMessage]);
  useEffect(() => setSubmissionId((id) => id || crypto.randomUUID()), []);
  return (
    <form action={action} className="mt-5 grid gap-4 sm:grid-cols-2"><p className="text-xs text-ink-soft sm:col-span-2">{ar?"تُستخدم بياناتك لمعالجة طلبك.":"Your data is used to process your request."} <a href={`/${locale}/legal/privacy`} className="underline">{ar?"سياسة الخصوصية":"Privacy policy"}</a></p>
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
      <label className="sm:col-span-2">{ar ? "رسالة الطلب" : "Request message"}<textarea name="notes" value={lead.draft} readOnly={!lead.ready} onChange={event => lead.setDraft(event.target.value)} maxLength={1000} rows={6} className={input} disabled={pending || saved} /></label>
      <p className="text-sm sm:col-span-2">{ar ? "نستخدم بياناتك للتواصل بخصوص هذا الطلب." : "We use your details to follow up on this request."}</p>
      <button type="submit" aria-live="polite" aria-busy={pending} disabled={pending || !lead.ready || !submissionId || saved} className={`flex min-h-14 items-center justify-center gap-2 rounded-lg px-5 py-3 font-bold transition-colors ${saved ? "bg-[#16734A] text-white" : result === "error" && !pending ? "bg-red-700 text-white" : "bg-[#F7CE1C] text-[#042A46] hover:bg-[#E6BE16]"} disabled:cursor-default`}>
        {pending ? <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-e-transparent motion-reduce:animate-none" /> : saved ? <span aria-hidden="true">✓</span> : null}
        {pending ? (ar ? "جارٍ التسجيل…" : "Submitting…") : saved ? (project ? (ar ? "تم تسجيل اهتمامك" : "Your interest has been registered") : (ar ? "تم تسجيل طلبك بنجاح" : "Request registered successfully")) : result === "error" ? (ar ? "تعذر التسجيل — أعد المحاولة" : "Registration failed — retry") : project ? (ar ? "تسجيل رغبة الشراء" : "Register purchase interest") : (ar ? "إرسال طلب الشراكة" : "Submit partnership request")}
      </button>
      {saved && savedMessage ? <a href={whatsappUrl} className="flex min-h-14 items-center justify-center gap-2 rounded-lg bg-[#16734A] px-5 py-3 font-bold text-white hover:bg-[#125B3B]"><WhatsAppMark />{ar ? "متابعة إلى واتساب" : "Continue to WhatsApp"}</a> :
      <button type="submit" name="channel" value="whatsapp" disabled={pending || !lead.ready || !submissionId || saved} className="flex min-h-14 items-center justify-center gap-2 rounded-lg bg-[#16734A] px-5 py-3 font-bold text-white hover:bg-[#125B3B] disabled:opacity-60"><WhatsAppMark />{ar ? "واتساب — تواصل مع المبيعات" : "WhatsApp — contact sales"}</button>}
      <span role={result === "error" ? "alert" : "status"} className="sr-only">{saved ? (project ? (ar ? "تم تسجيل اهتمامك" : "Your interest has been registered") : (ar ? "تم تسجيل طلبك." : "Your request was received.")) : result === "error" ? (ar ? "تعذر تسجيل الطلب. تحقق من الحقول وحاول مجددًا." : "We could not submit your request. Check the fields and try again.") : ""}</span>
    </form>
  );
}

function WhatsAppMark(){return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.7 7.4L3 20.5l1.5-4.7A8.5 8.5 0 1 1 20.5 11.6Z"/><path d="M8.2 7.6c-.5.3-.9 1.1-.7 2.1.6 2.9 3.6 5.7 6.3 6.2.9.1 1.8-.3 2.2-.9l.2-1.2-2.6-1.3-1 1.1c-1.7-.7-2.8-1.8-3.5-3.5l1-1-1.1-2.5Z"/></svg>}
