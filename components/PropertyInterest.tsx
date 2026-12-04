"use client";

import { useEffect } from "react";
import { SalesWhatsApp } from "./SalesWhatsApp";

export function record(id: string, event: "view" | "whatsapp") {
  void fetch("/api/property-interest", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, event }), keepalive: true,
  }).catch(() => {});
}

export function PropertyView({ id }: { id: string }) {
  useEffect(() => {
    const key = `awaed:view:${id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch { return; }
    record(id, "view");
  }, [id]);
  return null;
}

export function SalesLink({ id, url, label, track, locale }: { id: string; url: string; label: string; track: boolean; locale: "ar" | "en" }) {
  const contact = new URL(url);
  return <SalesWhatsApp locale={locale} phone={contact.pathname.slice(1)} message={contact.searchParams.get("text") || undefined}
    plotId={id} label={label} onSaved={track ? () => record(id, "whatsapp") : undefined}
    className="inline-flex rounded-full bg-brass px-5 py-3 text-sm font-bold text-ink hover:bg-gold-soft" />;
}
