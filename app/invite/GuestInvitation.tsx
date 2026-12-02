"use client";

import { useEffect, useState } from "react";
import { readGuestInvitation } from "./actions";

export function GuestInvitation() {
  const [invitation, setInvitation] = useState<Awaited<ReturnType<typeof readGuestInvitation>> | undefined>();
  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    let active = true;
    if (!token) setInvitation(null);
    else void readGuestInvitation(token).catch(() => null).then((result) => {
      if (active) setInvitation(result);
    });
    return () => { active = false; };
  }, []);

  if (invitation === undefined) return <p role="status">جارٍ تحميل الدعوة…</p>;
  if (!invitation) return <p role="alert">رابط الدعوة غير صالح أو انتهت صلاحيته.</p>;
  return (
    <>
      <h2 className="break-words text-xl font-bold">{invitation.name}</h2>
      <p className="whitespace-pre-wrap break-words">{invitation.message}</p>
    </>
  );
}
