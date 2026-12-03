"use client";

import { useEffect, useState } from "react";
import { openingStatus } from "@/lib/opening-settings";

export function OpeningCountdown() {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (now === undefined) return null;
  const status = openingStatus(now);
  if (status.phase === "ended") return <p>اختتمت فعاليات الافتتاح.</p>;
  if (status.phase === "open") return <p>الافتتاح مفتوح الآن حتى 9 مساءً بتوقيت السعودية.</p>;

  const remaining = Math.ceil((status.nextStart - now) / 1000);
  const days = Math.floor(remaining / 86400);
  const hours = Math.floor(remaining / 3600) % 24;
  const minutes = Math.floor(remaining / 60) % 60;
  const seconds = remaining % 60;
  return (
    <p>
      {status.phase === "closed" ? "مغلق الآن · الوقت حتى بدء الفترة التالية" : "الوقت حتى بدء الافتتاح"}
      {" "}<span dir="ltr" className="tabular-nums">{days}d {hours}h {minutes}m {seconds}s</span>
    </p>
  );
}
