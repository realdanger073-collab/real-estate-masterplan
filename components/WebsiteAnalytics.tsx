"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const ID = "G-FWXGXGRSR0";
const KEY = "awaed-analytics-consent";
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

export function WebsiteAnalytics() {
  const path = usePathname();
  const [allowed, setAllowed] = useState(false);
  const [choice, setChoice] = useState<string | null>(null);
  const publicPage = /^\/(ar|en|doha|riwa1|riwa2)(\/|$)/.test(path ?? "") && !/(\/admin|\/invite|\/auth)(\/|$)/.test(path ?? "");
  useEffect(() => {
    setAllowed(location.hostname === "awaedreal.sa" || location.hostname === "www.awaedreal.sa");
    try { setChoice(localStorage.getItem(KEY) ?? "unset"); } catch { setChoice("unset"); }
  }, []);
  useEffect(() => {
    if (!allowed || !publicPage || choice !== "yes") return;
    const w = window as AnalyticsWindow;
    if (!w.gtag) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () { w.dataLayer!.push(arguments); };
      w.gtag("js", new Date());
      w.gtag("config", ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
      document.head.appendChild(script);
    }
    // Never include query parameters, fragments, or form values.
    w.gtag("event", "page_view", { page_location: location.origin + path, page_referrer: "", page_title: document.title });
  }, [allowed, publicPage, choice, path]);
  function choose(value: string) {
    try { localStorage.setItem(KEY, value); } catch {}
    setChoice(value);
    if (value === "no") {
      (window as AnalyticsWindow).gtag?.("consent", "update", { analytics_storage: "denied" });
      location.reload();
    }
  }
  if (!allowed || !publicPage || choice === null) return null;
  const en = path?.startsWith("/en");
  return <aside className="fixed bottom-4 left-4 z-50 max-w-xs rounded-lg border bg-white p-3 text-sm text-black shadow" dir={en ? "ltr" : "rtl"}>
    {choice === "unset" ? <><p>{en ? "Allow optional website analytics?" : "هل تسمح بإحصاءات الزيارات الاختيارية؟"}</p><div className="mt-2 flex gap-3"><button type="button" onClick={() => choose("yes")}>{en ? "Accept" : "موافقة"}</button><button type="button" onClick={() => choose("no")}>{en ? "Decline" : "رفض"}</button></div></> : <button type="button" onClick={() => setChoice("unset")}>{en ? "Analytics preferences" : "تفضيلات الإحصاءات"}</button>}
  </aside>;
}
