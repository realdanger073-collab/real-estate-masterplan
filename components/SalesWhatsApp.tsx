"use client";

import { useActionState, useEffect, useRef, useState, useId } from "react";
import { submitInquiry } from "@/app/actions/inquiries";
import { useLeadMessage } from "@/lib/use-lead-message";
import { primarySalesPhone, salesWhatsAppUrl } from "@/lib/sales-contacts";
import { trackAwaedEvent } from "@/components/WebsiteAnalytics";
import { trackCampaignContact } from "@/components/CampaignAnalytics";

const initial = { status: "idle" as const };

export function SalesWhatsApp({locale, phone = primarySalesPhone, message, plotId, label, className, onSaved}: {
  locale: "ar" | "en"; phone?: string; message?: string; plotId?: string;
  label?: string; className?: string; onSaved?: () => void;
}) {
  const ar = locale === "ar";
  const dialog = useRef<HTMLDialogElement>(null);
  const [startedAt, setStartedAt] = useState(0);
  const [visible, setVisible] = useState(false);
  const [mobile, setMobile] = useState("");
  const [phoneMissing, setPhoneMissing] = useState(false);
  const [state, action, pending] = useActionState(submitInquiry, initial);
  const phoneError = phoneMissing ? (ar ? "فضلاً أدخل رقم الجوال." : "Please enter your mobile number.") : state.fieldErrors?.phone;
  const opened = useRef(false);
  const titleId = useId();
  const context = message?.trim() || (ar ? "السلام عليكم، أرغب في التواصل مع مبيعات عوايد العقارية والاستفسار عن المشاريع المتاحة." : "Hello, I would like to contact Awaed Real Estate sales about the available projects.");
  const lead = useLeadMessage(locale, context);
  const url = salesWhatsAppUrl(phone, state.savedMessage ?? context);
  useEffect(() => {
    if (state.whatsappReady && url && !opened.current) {
      opened.current = true;
      onSaved?.();
      if(state.persisted) trackAwaedEvent("awaed_generate_lead");
      trackCampaignContact("whatsapp");
      trackAwaedEvent("awaed_whatsapp_click");
      window.location.assign(url);
    }
  }, [state, url, onSaved]);
  useEffect(() => {
    if (visible && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [visible]);
  if (!url) return null;
  return <>
    <button type="button" className={className || "inline-flex rounded-lg bg-[#16734A] px-4 py-3 text-sm font-bold text-white"} disabled={!lead.ready} onClick={() => {
      setStartedAt(Date.now());
      setVisible(true);
    }}>{label || (ar ? "تواصل مع المبيعات مباشرة عبر واتساب" : "Contact sales directly on WhatsApp")}</button>
    <dialog ref={dialog} onClose={event => { event.stopPropagation(); setVisible(false); }} onCancel={event => { event.stopPropagation(); if (pending) event.preventDefault(); }} aria-labelledby={titleId} dir={ar ? "rtl" : "ltr"} className="m-auto max-h-[85dvh] overflow-y-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#DCE5EB] bg-white p-5 text-[#042A46] shadow-xl backdrop:bg-black/50">
      {visible && <><div className="flex items-center justify-between gap-3"><h2 id={titleId} className="text-xl font-bold">{ar ? "تواصل مباشر مع المبيعات" : "Contact sales directly"}</h2>
        <button type="button" aria-label={ar ? "إغلاق النموذج" : "Close form"} disabled={pending} onClick={() => dialog.current?.close()} className="rounded border px-3 py-1">×</button></div>
      <p className="mt-3 text-sm">{ar ? "سجّل اسمك ورقم جوالك أولًا. بعد حفظ بياناتك سنفتح محادثة واتساب مع المبيعات." : "Enter your name and mobile number. After saving your details, we will open WhatsApp."}</p>
      <form action={action} className="mt-4 grid gap-3">
        <input type="hidden" name="channel" value="whatsapp" />
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="form_started_at" value={startedAt} />
        <input type="hidden" name="plot_id" value={plotId || ""} />
        <div className="sr-only" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <label className="text-sm font-medium">{ar ? "الاسم" : "Name"}<input name="name" value={lead.name} readOnly={!lead.ready} onChange={e => lead.updateName(e.target.value)} required minLength={2} maxLength={120} autoComplete="name" className="mt-1 block w-full rounded border p-3" />{state.fieldErrors?.name && <span className="text-xs text-red-700">{state.fieldErrors.name}</span>}</label>
        <label className="text-sm font-medium">{ar ? "رقم الجوال" : "Mobile number"}<input name="phone" value={mobile} readOnly={!lead.ready} onInvalid={() => setPhoneMissing(!mobile.trim())} onChange={e => { setMobile(e.target.value); setPhoneMissing(false); }} placeholder="05XXXXXXXX" aria-invalid={Boolean(phoneError)} required type="tel" dir="ltr" inputMode="tel" autoComplete="tel" maxLength={40} className="mt-1 block w-full rounded border p-3" />{phoneError && <span className="text-xs text-red-700">{phoneError}</span>}</label>
        <label className="text-sm font-medium">{ar ? "رسالة الاستفسار" : "Inquiry message"}
          <textarea name="message" value={lead.draft} readOnly={!lead.ready} onChange={e => lead.setDraft(e.target.value)} required minLength={5} maxLength={5000} rows={6} disabled={pending || state.whatsappReady} className="mt-1 block w-full rounded border p-3" />
          <span className="mt-1 block text-xs text-ink-soft">{ar ? "رسالة جاهزة حسب طلبك، ويمكنك تعديلها." : "A prepared message you can edit."}</span>
          {state.fieldErrors?.message && <span className="text-xs text-red-700">{state.fieldErrors.message}</span>}
        </label>
        <p className="text-xs">{ar ? "نحفظ بيانات التواصل لمتابعة استفسارك لدى فريق المبيعات." : "We save your contact details to follow up on your inquiry."}</p>
        <button disabled={pending || !lead.ready || state.whatsappReady} className="rounded-lg bg-[#16734A] p-3 font-bold text-white disabled:opacity-60">{pending ? (ar ? "جارٍ حفظ البيانات..." : "Saving details...") : (ar ? "متابعة إلى واتساب" : "Continue to WhatsApp")}</button>
        {state.status === "error" && <p role="alert" className="text-sm text-red-700">{ar ? "تعذر حفظ البيانات. تحقق من الاسم والجوال وحاول مرة أخرى." : "Could not save your details. Check your name and phone and try again."}</p>}
        {state.whatsappReady && <a href={url} className="font-semibold underline">{ar ? "تم الحفظ — افتح واتساب" : "Saved — open WhatsApp"}</a>}
      </form></>}
    </dialog>
  </>;
}
