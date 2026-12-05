"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  submitInquiry,
} from "@/app/actions/inquiries";

import { useLeadMessage } from "@/lib/use-lead-message";
import { primarySalesPhone, salesWhatsAppUrl } from "@/lib/sales-contacts";
import { trackAwaedEvent } from "@/components/WebsiteAnalytics";
import { trackCampaignContact } from "@/components/CampaignAnalytics";

const initialInquiryState = { status: "idle" as const };

type InquiryLabels = {
  name: string;
  email: string;
  phone: string;
  message: string;
  submit: string;
  privacy: string;
  success: string;
  error: string;
  sending: string;
};

export function InquiryForm({ labels, locale, plotId = "", initialMessage = "" }: { labels: InquiryLabels; locale: "ar" | "en"; plotId?: string; initialMessage?: string }) {
  const [state, formAction, pending] = useActionState(
    submitInquiry,
    initialInquiryState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const trackedState = useRef<typeof state | null>(null);
  const preparedMessage = initialMessage.trim() || (locale === "ar" ? "السلام عليكم، أرغب في الاستفسار عن مشاريع عوايد العقارية ومعرفة التفاصيل المتاحة. شكرًا لكم." : "Hello, I would like to enquire about Awaed Real Estate projects and learn more about the available options. Thank you.");
  const lead = useLeadMessage(locale, preparedMessage);
  const messageLength = lead.draft.length;
  const [startedAt, setStartedAt] = useState(0);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [phoneMissing, setPhoneMissing] = useState(false);
  const phoneError = phoneMissing ? (locale === "ar" ? "فضلاً أدخل رقم الجوال، حتى نتمكن من التواصل معك." : "Please enter your mobile number so we can contact you.") : state.fieldErrors?.phone;

  const whatsappUrl = salesWhatsAppUrl(primarySalesPhone, state.savedMessage ?? lead.initial);

  useEffect(() => { setStartedAt(Date.now()); }, []);
  useEffect(() => {
    if (trackedState.current === state) return;
    trackedState.current = state;
    if (state.status === "success" && state.persisted) trackAwaedEvent("awaed_generate_lead");
    if (state.whatsappReady) {
      trackCampaignContact("whatsapp");
      trackAwaedEvent("awaed_whatsapp_click");
      window.location.assign(whatsappUrl);
    }
  }, [state, whatsappUrl]);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      lead.reset();
      setPhone("");
      setEmail("");
      setPhoneMissing(false);
      setStartedAt(Date.now());
    }
    if (state.fieldErrors && Object.keys(state.fieldErrors).length > 0) {
      formRef.current?.querySelector<HTMLElement>(`[aria-invalid="true"]`)?.focus();
    } else if (state.status === "success" || state.status === "error") {
      feedbackRef.current?.focus();
    }
  }, [state, preparedMessage]);

  return (
    <form
      ref={formRef}
      action={formAction}
      aria-busy={pending}
      className="mt-5 grid gap-4 sm:grid-cols-2"
    >
      <input type="hidden" name="form_started_at" value={startedAt} />
      <input type="hidden" name="plot_id" value={plotId} />
      <input type="hidden" name="locale" value={locale} />
      <div
        className="sr-only"
        aria-hidden="true"
      >
        <label>
          Leave this field empty
          <input
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>
      <label className="text-sm font-medium">
        {labels.name}
        <input
          name="name"
          value={lead.name}
          readOnly={!lead.ready}
          onChange={event => lead.updateName(event.target.value)}
          required
          aria-describedby={state.fieldErrors?.name ? "inquiry-name-error inquiry-privacy" : "inquiry-privacy"}
          aria-invalid={Boolean(state.fieldErrors?.name)}
          minLength={2}
          maxLength={120}
          autoComplete="name"
          autoCapitalize="words"
          spellCheck={false}
          className={`mt-1 w-full rounded-lg border px-3 py-2.5 outline-none transition focus:border-sea focus:ring-2 focus:ring-sea/20 ${state.fieldErrors?.name ? "border-red-600" : "border-ink/20"}`}
        />
        {state.fieldErrors?.name && <span id="inquiry-name-error" className="mt-1 block text-xs text-red-700">{state.fieldErrors.name}</span>}
      </label>
      <label className="text-sm font-medium">
        {labels.email} {locale === "ar" ? "(اختياري)" : "(optional)"}
        <input
          name="email"
          value={email}
          readOnly={!lead.ready}
          onChange={event => setEmail(event.target.value)}
          type="email"
          maxLength={254}
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={state.fieldErrors?.email ? "inquiry-email-error" : undefined}
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          dir="ltr"
          className={`mt-1 w-full rounded-lg border px-3 py-2.5 outline-none transition focus:border-sea focus:ring-2 focus:ring-sea/20 ${state.fieldErrors?.email ? "border-red-600" : "border-ink/20"}`}
        />
        {state.fieldErrors?.email && <span id="inquiry-email-error" className="mt-1 block text-xs text-red-700">{state.fieldErrors.email}</span>}
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        {labels.phone}
        <input
          name="phone"
          value={phone}
          readOnly={!lead.ready}
          onInvalid={() => setPhoneMissing(!phone.trim())}
          onChange={event => { setPhone(event.target.value); setPhoneMissing(false); }}
          placeholder="05XXXXXXXX"
          type="tel"
          required
          maxLength={40}
          aria-invalid={Boolean(phoneError)}
          aria-describedby={phoneError ? "inquiry-phone-error" : undefined}
          autoComplete="tel"
          inputMode="tel"
          dir="ltr"
          className={`mt-1 w-full rounded-lg border px-3 py-2.5 outline-none transition focus:border-sea focus:ring-2 focus:ring-sea/20 ${phoneError ? "border-red-600" : "border-ink/20"}`}
        />
        {phoneError && <span id="inquiry-phone-error" className="mt-1 block text-xs text-red-700">{phoneError}</span>}
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        {labels.message}
        <textarea
          name="message"
          value={lead.draft}
          readOnly={!lead.ready}
          required
          minLength={5}
          maxLength={5000}
          aria-invalid={Boolean(state.fieldErrors?.message)}
          aria-describedby={state.fieldErrors?.message ? "inquiry-message-count inquiry-message-error" : "inquiry-message-count"}
          onChange={(event) => lead.setDraft(event.target.value)}
          rows={6}
          spellCheck={true}
          className={`mt-1 w-full rounded-lg border px-3 py-2.5 outline-none transition focus:border-sea focus:ring-2 focus:ring-sea/20 ${state.fieldErrors?.message ? "border-red-600" : "border-ink/20"}`}
        />
        <span className="mt-1 block text-xs text-ink-soft">{locale === "ar" ? "جهّزنا لك الرسالة، ويمكنك تعديلها قبل الإرسال." : "Your message is ready to send. You can edit it before submitting."}</span>
        {state.fieldErrors?.message && <span id="inquiry-message-error" className="mt-1 block text-xs text-red-700">{state.fieldErrors.message}</span>}
      </label>
      <p id="inquiry-message-count" className="text-xs text-ink-soft sm:col-span-2" aria-live="polite">{messageLength.toLocaleString(locale)} / 5,000</p>
      <p id="inquiry-privacy" className="text-xs text-ink-soft sm:col-span-2">{labels.privacy}</p>
      {state.status !== "idle" && (
        <p
          ref={feedbackRef}
          tabIndex={-1}
          role={state.status === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`rounded-lg p-3 text-sm sm:col-span-2 ${
            state.status === "success"
              ? "bg-emerald-50 text-emerald-800"
              : "bg-red-50 text-red-800"
          }`}
        >
          {state.status === "success" ? labels.success : Object.keys(state.fieldErrors ?? {}).length ? (locale === "ar" ? "فضلاً راجع الحقول الموضحة أعلاه." : "Please review the highlighted fields above.") : labels.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || !lead.ready}
        className="rounded-xl bg-sea px-5 py-3 font-semibold text-white hover:bg-sea-deep disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? labels.sending : labels.submit}
      </button>
      <button type="submit" name="channel" value="whatsapp" disabled={pending || !lead.ready}
        className="rounded-xl bg-[#16734A] px-5 py-3 font-semibold text-white disabled:opacity-60">
        {locale === "ar" ? "واتساب — تواصل مع المبيعات" : "WhatsApp — contact sales"}
      </button>
      {state.whatsappReady && <a href={whatsappUrl} className="sm:col-span-2 text-sm font-semibold underline">{locale === "ar" ? "تم الحفظ — افتح واتساب" : "Saved — open WhatsApp"}</a>}
    </form>
  );
}
