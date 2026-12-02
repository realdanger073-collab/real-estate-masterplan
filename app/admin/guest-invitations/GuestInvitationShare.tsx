"use client";

import { useState } from "react";

export function GuestInvitationShare({ url }: { url: string }) {
  const [feedback, setFeedback] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("تم نسخ الرابط.");
    } catch {
      setFeedback("حدد الرابط وانسخه يدويًا.");
    }
  }

  const whatsApp = "https://wa.me/?text=" + encodeURIComponent("دعوة خاصة من عوايد العقارية\n" + url);

  return (
    <div className="mt-3 space-y-2">
      <label className="block text-sm">رابط الدعوة
        <input value={url} readOnly dir="ltr" className="block w-full rounded border p-2" />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void copy()} className="rounded border px-3 py-2">نسخ الرابط</button>
        <a href={whatsApp} target="_blank" rel="noopener noreferrer" className="rounded border px-3 py-2">مشاركة عبر واتساب</a>
      </div>
      <p role="status" className="text-sm">{feedback}</p>
    </div>
  );
}
