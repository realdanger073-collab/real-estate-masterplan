"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const ID = "GTM-M92HQPB5";
const KEY = "awaed-analytics-consent";
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

export function trackAwaedEvent(event: "awaed_purchase_interest" | "awaed_whatsapp_click") {
  if (!/^\/(ar|en|doha|riwa1|riwa2)(\/(properties|masterplan|about|contact|privacy))?\/?$/.test(location.pathname) || location.search || location.hash) return;
  try { if (localStorage.getItem(KEY) !== "yes") return; } catch { return; }
  if (!["awaedreal.sa", "www.awaedreal.sa"].includes(location.hostname) || !document.getElementById("awaed-gtm")) return;
  (window as AnalyticsWindow).dataLayer?.push({ event });
}

export function WebsiteAnalytics() {
  const path = usePathname();
  const [allowed, setAllowed] = useState(false);
  const [choice, setChoice] = useState<string | null>(null);
  const publicPage = /^\/(ar|en|doha|riwa1|riwa2)(\/(properties|masterplan|about|contact|privacy))?\/?$/.test(path ?? "");
  useEffect(() => {
    setAllowed(location.hostname === "awaedreal.sa" || location.hostname === "www.awaedreal.sa");
    try { setChoice(localStorage.getItem(KEY) ?? "unset"); } catch { setChoice("unset"); }
  }, []);
  useEffect(() => {
    if (!allowed || !publicPage || choice !== "yes") return;
    const w = window as AnalyticsWindow;
    if (location.search || location.hash) return;
    w.dataLayer = w.dataLayer || [];
    if (!document.getElementById("awaed-gtm")) {
      w.gtag = function () { w.dataLayer!.push(arguments); };
      w.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      w.dataLayer.push({ event: "awaed_analytics_ready" });
      const script = document.createElement("script");
      script.id = "awaed-gtm";
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtm.js?id=" + ID;
      document.head.appendChild(script);
    }
    w.dataLayer.push({ event: "awaed_page_view", awaed_page_location: location.origin + path });
  }, [allowed, publicPage, choice, path]);
  useEffect(() => {
    if (!allowed || !publicPage || choice !== "yes") return;
    function click(event: MouseEvent) {
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!anchor) return;
      try {
        const url = new URL(anchor.getAttribute("href") || "", location.origin);
        if (["wa.me", "api.whatsapp.com", "web.whatsapp.com"].includes(url.hostname)) trackAwaedEvent("awaed_whatsapp_click");
      } catch {}
    }
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [allowed, publicPage, choice]);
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
    {choice === "unset" ? <><p>{en ? "Allow optional website analytics?" : "هل تسمح بإحصاءات الزيارات الاختيارية؟"}</p><div className="mt-2 flex gap-3"><button type="button" onClick={() => choose("yes")}>{en ? "Accept" : "موافقة"}</button><button type="button" onClick={() => choose("no")}>{en ? "Decline" : "رفض"}</button></div></> : <button type="button" onClick={() => { if (choice === "yes") { try { localStorage.removeItem(KEY); } catch {} (window as AnalyticsWindow).gtag?.("consent", "update", { analytics_storage: "denied" }); location.reload(); } else setChoice("unset"); }}>{en ? "Analytics preferences" : "تفضيلات الإحصاءات"}</button>}
  </aside>;
}
