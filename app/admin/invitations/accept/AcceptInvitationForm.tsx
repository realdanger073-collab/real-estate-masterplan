"use client";

import { useActionState, useEffect, useState } from "react";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { adminAuthButtonClass, adminAuthInputClass } from "@/components/AdminAuthCard";
import { acceptSalesInvitation } from "./actions";

export function AcceptInvitationForm() {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const inviteToken = hash.get("token_hash") ?? "";
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
    setToken((current) => current ?? (/^[a-z0-9_-]{32,256}$/i.test(inviteToken) ? inviteToken : ""));
  }, []);
  const [error, action] = useActionState(acceptSalesInvitation, "");
  if (token === null) return <p role="status">جارٍ التحقق من الرابط…</p>;
  if (!token) return <p role="alert">رابط الدعوة غير صالح.</p>;
  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="token" value={token} />
      <label className="block">كلمة المرور الجديدة
        <input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required className={adminAuthInputClass} />
      </label>
      <label className="block">تأكيد كلمة المرور
        <input name="confirmation" type="password" autoComplete="new-password" required className={adminAuthInputClass} />
      </label>
      {error && <p role="alert">{error}</p>}
      <AdminSubmitButton label="حفظ كلمة المرور" pendingLabel="جارٍ الحفظ…" className={adminAuthButtonClass} />
    </form>
  );
}
