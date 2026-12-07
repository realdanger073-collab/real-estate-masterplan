"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import type { ProjectMarker } from "./Roadmap";
const ParcelExplorer = dynamic(() => import("./ParcelExplorer").then(m => m.ParcelExplorer), { ssr: false });
export function MasterplanLocations({ locale, origin, markers }: { locale: "ar" | "en"; origin: string; markers: ProjectMarker[] }) {
  const [open, setOpen] = useState(false);
  const ar = locale === "ar";
  return <details className="rounded-xl border bg-white p-4" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary className="cursor-pointer font-semibold">{ar ? "خريطة مواقع المشاريع" : "Project locations map"}</summary>
    {open && <div className="mt-4"><ParcelExplorer parcels={[]} unavailable={false} locale={locale} whatsapp={null} origin={origin} overviewProjects={markers} /></div>}
  </details>;
}
