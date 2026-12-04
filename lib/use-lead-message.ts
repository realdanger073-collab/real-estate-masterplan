import { useState } from "react";

type Locale = "ar" | "en";

function greeting(locale: Locale, name: string) {
  const clean = name.trim().replace(/\s+/g, " ");
  if (locale === "ar") return "السلام عليكم، يعطيكم العافية.\n\n" + (clean ? "معكم " + clean + "، " : "");
  return "Hello,\n\n" + (clean ? "My name is " + clean + ". " : "");
}

function bodyFor(locale: Locale, context: string) {
  if (locale === "en") return context.trim().replace(/^Hello[,!]?\s*/i, "");
  return context.trim()
    .replace(/^السلام عليكم(?: ورحمة الله وبركاته)?[،,.\s]+(?:يعطيكم العافية[.،\s]*)?/, "")
    .replace(/أرغب في الاستفسار عن/g, "حاب أستفسر عن")
    .replace(/أرغب في تسجيل رغبة شراء في مشروع/g, "عندي رغبة بالشراء في مشروع")
    .replace(/أرغب بالاستفسار عن/g, "حاب أستفسر عن")
    .replace(/وأود معرفة/g, "وحاب أعرف")
    .replace(/وأرغب في معرفة/g, "وحاب أعرف")
    .replace(/أرجو تزويدي بالتفاصيل\.?/g, "بانتظار تواصلكم، وشكرًا لكم.");
}

export function useLeadMessage(locale: Locale, context: string, limit = 5000) {
  const initial = greeting(locale, "") + bodyFor(locale, context);
  const [name, setName] = useState("");
  const [draft, setDraft] = useState(initial);
  function updateName(next: string) {
    const previous = greeting(locale, name);
    const replacement = greeting(locale, next);
    setDraft(current => {
      if (!current.startsWith(previous)) return current;
      const updated = replacement + current.slice(previous.length);
      // Keep manual edits intact even if adding a name would exceed the limit.
      return updated.length <= limit ? updated : current;
    });
    setName(next);
  }
  function reset() {
    setName("");
    setDraft(initial);
  }
  return { name, draft, setDraft, updateName, reset, initial };
}
