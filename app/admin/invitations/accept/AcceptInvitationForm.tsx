"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { AdminSubmitButton } from "@/components/AdminActionButtons";
import { adminAuthButtonClass, adminAuthInputClass } from "@/components/AdminAuthCard";
import { acceptSalesInvitation } from "./actions";

export function AcceptInvitationForm() {
  const [credential, setCredential] = useState<{token:string;access:string;refresh:string} | false | null>(null);
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const inviteToken = hash.get("token_hash") ?? "";
    const access = hash.get("access_token") ?? "";
    const refresh = hash.get("refresh_token") ?? "";
    const validSession = hash.get("type") === "invite" && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(access) && access.length <= 8192 && /^[A-Za-z0-9_-]{8,512}$/.test(refresh);
    const next = /^[a-z0-9_-]{32,256}$/i.test(inviteToken) ? {token:inviteToken,access:"",refresh:""} : validSession ? {token:"",access,refresh} : false;
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
    setCredential(current => current ?? next);
  }, []);
  const [error, action] = useActionState(acceptSalesInvitation, "");
  if (credential === null) return <p role="status">جارٍ التحقق من الرابط…</p>;
  if (!credential) return <div className="mt-4 space-y-3"><p role="alert">رابط الدعوة غير صالح أو سبق استخدامه.</p><Link className="underline" href="/admin/forgot-password">تعيين كلمة مرور عبر البريد</Link><p><Link className="underline" href="/admin/login">تسجيل الدخول</Link></p></div>;
  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="token" value={credential.token} />
      <input type="hidden" name="invite-access" value={credential.access} />
      <input type="hidden" name="invite-refresh" value={credential.refresh} />
      <label className="block">كلمة المرور الجديدة
        <input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required className={adminAuthInputClass} />
      </label>
      <label className="block">تأكيد كلمة المرور
        <input name="confirmation" type="password" autoComplete="new-password" required className={adminAuthInputClass} />
      </label>
      {error && <div><p role="alert">{error}</p><Link className="underline" href="/admin/forgot-password">طلب رابط جديد لتعيين كلمة المرور</Link></div>}
      <AdminSubmitButton label="حفظ كلمة المرور" pendingLabel="جارٍ الحفظ…" className={adminAuthButtonClass} />
    </form>
  );
}
