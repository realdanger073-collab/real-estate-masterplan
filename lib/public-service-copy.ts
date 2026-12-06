/** CMS service records are single-language today. Preserve authored copy and
 * identify unambiguously Arabic/English text; do not manufacture translations. */
export type PublicService = { id: string; title: string; description: string };
export function serviceTextLanguage(value: string): "ar" | "en" | undefined {
  const arabic = /\p{Script=Arabic}/u.test(value);
  const latin = /\p{Script=Latin}/u.test(value);
  return arabic === latin ? undefined : arabic ? "ar" : "en";
}
export function serviceUsesOtherLanguage(service: PublicService, locale: "ar" | "en") {
  return [service.title, service.description].some(value => {
    const language = serviceTextLanguage(value);
    return language !== undefined && language !== locale;
  });
}
export function serviceLanguageNote(locale: "ar" | "en") {
  return locale === "ar"
    ? "بعض نصوص هذه الخدمة معروضة بلغتها الأصلية."
    : "Some of this service information is shown in its original language.";
}
export function serviceWhatsAppLabel(locale: "ar" | "en") {
  return locale === "ar" ? "استفسر عبر واتساب" : "Enquire via WhatsApp";
}
export function serviceWhatsAppNote(locale: "ar" | "en") {
  return locale === "ar"
    ? "أدخل اسمك ورقم جوالك أولًا، ثم انتقل إلى واتساب بعد حفظ بياناتك."
    : "Enter your name and mobile number first, then continue to WhatsApp after your details are saved.";
}
export function filterPublicServices(rows: PublicService[]) {
  return rows.filter(service => !/(contracting|المقاولات|مقاولات|survey|engineering|soil test|architectural|structural|interior|exterior design|subdivision|land planning|deed processing|المساح|الهندس|فحص الترب|الخرائط|الديكور|فرز الوحدات|تقسيم الأراض|تخطيط الأراض|الصكوك)/i.test(`${service.title} ${service.description}`));
}
