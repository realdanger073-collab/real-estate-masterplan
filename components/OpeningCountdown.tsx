"use client";

import { useEffect, useState } from "react";
import { openingStatus } from "@/lib/opening-settings";

export function OpeningCountdown({ locale }: { locale: "ar" | "en" }) {
  const ar = locale === "ar";
  const [now, setNow] = useState<number>();
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (now === undefined) return null;
  const status = openingStatus(now);
  if (status.phase === "ended") return <p>{ar ? "اختتمت فعاليات الافتتاح." : "The opening event has ended."}</p>;
  if (status.phase === "open") return <p>{ar ? "الافتتاح مفتوح الآن حتى 9 مساءً بتوقيت السعودية." : "The event is open until 9 PM Saudi time."}</p>;

  const remaining = Math.ceil((status.nextStart - now) / 1000);
  const days = Math.floor(remaining / 86400);
  const hours = Math.floor(remaining / 3600) % 24;
  const minutes = Math.floor(remaining / 60) % 60;
  const seconds = remaining % 60;
  return (
    <p>
      {status.phase === "closed"
        ? (ar ? "مغلق الآن · تبدأ الفترة التالية بعد" : "Closed now. Next session begins in")
        : (ar ? "يبدأ الافتتاح بعد" : "Opening begins in")}
      {" "}<span dir={ar ? "rtl" : "ltr"} className="tabular-nums">{ar ? `${days} يوم، ${hours} ساعة، ${minutes} دقيقة، ${seconds} ثانية` : `${days}d ${hours}h ${minutes}m ${seconds}s`}</span>
    </p>
  );
}
