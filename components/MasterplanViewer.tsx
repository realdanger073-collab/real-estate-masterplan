"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { countByStatus, plots, type PlotStatus } from "@/data/demo-plots";
import type { Dictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { DemoBadge } from "./DemoBadge";
import { PlotMap } from "./PlotMap";
import { StatusChip } from "./StatusChip";

type Filter = PlotStatus | "all";
const STATUSES: PlotStatus[] = ["available", "reserved", "sold"];

export function MasterplanViewer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [selectedId, setSelectedId] = useState<string | null>("DEMO-PLOT-14");
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const detailsHeadingRef = useRef<HTMLHeadingElement>(null);
  const t = dict.masterplan;
  const counts = useMemo(() => countByStatus(plots), []);
  const selected = plots.find((p) => p.id === selectedId) ?? null;
  const normalizedSearch = search.trim().toLocaleLowerCase(locale);
  const filteredPlots = plots.filter((plot) => {
    const matchesStatus = filter === "all" || plot.status === filter;
    const matchesSearch = !normalizedSearch || plot.label.toLocaleLowerCase().includes(normalizedSearch) || plot.block.toLocaleLowerCase().includes(normalizedSearch);
    return matchesStatus && matchesSearch;
  });
  const nf = new Intl.NumberFormat(locale);

  useEffect(() => {
    if (!selectedId) return;
    detailsHeadingRef.current?.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 1023px)").matches) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      panelRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    }
  }, [selectedId]);

  function handleFilter(next: Filter) {
    setFilter(next);
    if (next !== "all" && selected && selected.status !== next) setSelectedId(null);
  }

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-[#dfe6df] bg-white p-4 shadow-[0_18px_50px_-38px_rgba(16,44,42,.35)] sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div><p className="text-xs font-bold tracking-[.16em] text-[#9a7b48]">{locale === "ar" ? "استكشف الأراضي" : "EXPLORE PLOTS"}</p><h2 className="mt-2 text-xl font-bold text-[#173d38]">{locale === "ar" ? "اختر القطعة المناسبة لك" : "Choose the plot that suits you"}</h2></div>
          <label htmlFor="plot-search" className="block w-full lg:max-w-xs"><span className="sr-only">{t.searchLabel}</span><input id="plot-search" type="search" value={search} onChange={(event) => { const value = event.target.value; setSearch(value); const query = value.trim().toLocaleLowerCase(locale); const match = selected && (selected.label.toLocaleLowerCase(locale).includes(query) || selected.block.toLocaleLowerCase(locale).includes(query)); if (selected && !match) setSelectedId(null); }} placeholder={t.searchPlaceholder} aria-controls="masterplan-map" autoComplete="off" maxLength={40} className="w-full rounded-full border border-[#dce4dc] bg-[#f8faf7] px-5 py-3 text-sm outline-none transition placeholder:text-[#9aa8a0] focus:border-[#547b6b] focus:ring-4 focus:ring-[#547b6b]/10" dir="auto" /></label>
        </div>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={t.filterLabel}>
          <FilterButton active={filter === "all"} onClick={() => handleFilter("all")} tone="all">{t.filterAll} <span className="opacity-70">{nf.format(plots.length)}</span></FilterButton>
          {STATUSES.map((status) => <FilterButton key={status} active={filter === status} onClick={() => handleFilter(status)} tone={status}>{dict.status[status]} <span className="opacity-70">{nf.format(counts[status])}</span></FilterButton>)}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)_320px]">\n        <aside className="hidden xl:block">\n          <div className="sticky top-24 overflow-hidden rounded-3xl border border-[#dce4dc] bg-white shadow-[0_20px_60px_-42px_rgba(16,44,42,.4)]">\n            <div className="bg-[#173d38] px-5 py-6 text-white"><p className="text-[10px] font-bold tracking-[.18em] text-[#d2b783]">WALEED REAL ESTATE</p><h2 className="mt-2 text-lg font-bold">{locale === "ar" ? "لوحة إدارة المشروع" : "Project dashboard"}</h2><p className="mt-1 text-xs text-white/60">{locale === "ar" ? "نموذج عرض تفاعلي" : "Interactive presentation demo"}</p></div>\n            <div className="p-3"><p className="px-3 pb-2 pt-1 text-[10px] font-bold text-[#9aa8a0]">{locale === "ar" ? "إدارة المشروع" : "PROJECT MANAGEMENT"}</p>\n              <div className="space-y-1 text-sm">\n                <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-[#71817b]"><span>▦</span>{locale === "ar" ? "نظرة عامة" : "Overview"}</div>\n                <div className="flex items-center gap-3 rounded-xl bg-[#eaf1ed] px-3 py-3 font-bold text-[#173d38]"><span>⌖</span>{locale === "ar" ? "الخريطة التفاعلية" : "Interactive map"}<span className="ms-auto size-2 rounded-full bg-[#2d8a67]" /></div>\n                <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-[#71817b]"><span>▤</span>{locale === "ar" ? "القطع والأراضي" : "Land parcels"}</div>\n                <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-[#71817b]"><span>▣</span>{locale === "ar" ? "الحجوزات" : "Reservations"}</div>\n                <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-[#71817b]"><span>▥</span>{locale === "ar" ? "التقارير" : "Reports"}</div>\n              </div>\n              <div className="my-4 h-px bg-[#e7ece6]" />\n              <p className="px-3 pb-2 text-[10px] font-bold text-[#9aa8a0]">{locale === "ar" ? "إعدادات النظام" : "SYSTEM"}</p>\n              <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#71817b]"><span>⚙</span>{locale === "ar" ? "إعدادات المشروع" : "Project settings"}</div>\n              <div className="mt-5 rounded-2xl bg-[#f4f7f3] p-4"><p className="text-xs font-bold text-[#173d38]">{locale === "ar" ? "حالة النموذج" : "Demo status"}</p><p className="mt-2 text-[11px] leading-5 text-[#71817b]">{locale === "ar" ? "البيانات والقطع المعروضة افتراضية لغرض استعراض النظام." : "All parcels and figures are illustrative demo data."}</p><span className="mt-3 inline-flex rounded-full bg-[#e3efe8] px-3 py-1 text-[10px] font-bold text-[#28704f]">{locale === "ar" ? "وضع العرض" : "Presentation mode"}</span></div>\n            </div>\n          </div>\n        </aside>
        <section aria-labelledby="map-heading" className="min-w-0 overflow-hidden rounded-3xl border border-[#dce4dc] bg-white shadow-[0_20px_60px_-42px_rgba(16,44,42,.4)]">
          <h2 id="map-heading" className="sr-only">{t.mapLabel}</h2>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7ece6] px-4 py-4 sm:px-6">
            <div><h3 className="font-bold text-[#173d38]">{locale === "ar" ? "الخريطة التفاعلية" : "Interactive map"}</h3><p className="mt-1 text-xs text-[#71817b]">{t.mapInteractionHint}</p></div>
            <span className="rounded-full bg-[#f3f6f1] px-3 py-1.5 text-xs font-semibold text-[#61756b]">{nf.format(filteredPlots.length)} / {nf.format(plots.length)}</span>
          </div>
          <div id="masterplan-map" className="bg-[#edf2ed] p-2 sm:p-4">
            <PlotMap plots={filteredPlots} statusLabels={dict.status} ariaLabel={t.mapLabel} onSelect={setSelectedId} selectedId={selectedId} activeStatus="all" controlsLabels={t.mapControls} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e7ece6] px-4 py-3 text-xs text-[#71817b] sm:px-6">
            <div className="flex flex-wrap gap-4">{STATUSES.map((status) => <StatusChip key={status} status={status} label={dict.status[status]} />)}</div>
            <DemoBadge label={dict.demo.badge} />
          </div>
          {filteredPlots.length === 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e7ece6] p-5" role="status"><p className="text-sm text-[#61756b]">{t.noSearchResults}</p><button type="button" onClick={() => { setSearch(""); setFilter("all"); setSelectedId(null); }} className="rounded-full border border-[#b8c7bb] px-4 py-2 text-sm font-semibold">{t.clearFilters}</button></div>}
        </section>

        <aside ref={panelRef} aria-live="polite" className="xl:sticky xl:top-24 xl:self-start">
          <div className="overflow-hidden rounded-3xl border border-[#dce4dc] bg-white shadow-[0_20px_60px_-42px_rgba(16,44,42,.4)]">
            <div className="bg-[#173d38] px-6 py-5 text-white"><p className="text-xs font-semibold text-white/60">{locale === "ar" ? "تفاصيل الاختيار" : "YOUR SELECTION"}</p><h2 ref={detailsHeadingRef} tabIndex={-1} className="mt-1 text-xl font-bold outline-none">{selected ? selected.label : t.emptyTitle}</h2></div>
            {selected ? <div className="p-6">
              <div className="flex items-center justify-between gap-3"><span className="text-sm text-[#71817b]">{t.status}</span><StatusChip status={selected.status} label={dict.status[selected.status]} /></div>
              <dl className="mt-4 divide-y divide-[#e7ece6] border-y border-[#e7ece6] text-sm">
                <Row label={t.plotNumber} value={selected.label} /><Row label={t.block} value={selected.block} /><Row label={t.area} value={`${nf.format(selected.areaM2)} ${t.areaUnit}`} /><Row label={t.price} value={selected.price === null ? t.priceOnRequest : `${nf.format(selected.price)} ${t.currency}`} />
              </dl>
              <p className="mt-4 rounded-xl bg-[#f5f7f3] p-3 text-xs leading-6 text-[#71817b]">{dict.demo.note}</p>
              <div className="mt-5 flex flex-col gap-2">{selected.status === "sold" ? <p className="text-sm text-[#71817b]">{t.inquireDisabledHint}</p> : <Link href={`/${locale}?plotId=${encodeURIComponent(selected.id)}#contact`} className="rounded-full bg-[#173d38] px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-[#24564e]">{t.inquire}</Link>}<button type="button" onClick={() => setSelectedId(null)} className="rounded-full border border-[#cbd6cd] px-5 py-3 text-sm font-semibold text-[#52665c] hover:bg-[#f5f7f3]">{t.close}</button></div>
            </div> : <div className="p-6"><p className="text-sm leading-7 text-[#71817b]">{t.emptyText}</p><div className="mt-5 rounded-2xl bg-[#f5f7f3] p-5 text-center"><span className="mx-auto grid size-11 place-items-center rounded-full bg-white text-xl text-[#9a7b48]">⌖</span><p className="mt-3 text-sm font-semibold text-[#52665c]">{locale === "ar" ? "اضغط على أي قطعة في الخريطة" : "Select any plot on the map"}</p></div></div>}
          </div>
        </aside>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e0e7df] bg-[#f2f5f0] px-5 py-4 text-sm text-[#65776d]"><p>{t.schematicNote}</p><Link href={`/${locale}#contact`} className="font-bold text-[#173d38] underline underline-offset-4">{dict.home.ctaSecondary}</Link></div>
    </div>
  );
}

function FilterButton({ active, onClick, children, tone }: { active: boolean; onClick: () => void; children: React.ReactNode; tone: Filter }) {
  const styles = tone === "available" ? active ? "border-[#176b4b] bg-[#176b4b] text-white" : "border-[#c9ded2] bg-[#f2f8f4] text-[#176b4b]" : tone === "reserved" ? active ? "border-[#a66b12] bg-[#a66b12] text-white" : "border-[#ead9b8] bg-[#fbf7ee] text-[#98600c]" : tone === "sold" ? active ? "border-[#a9443f] bg-[#a9443f] text-white" : "border-[#ebcecc] bg-[#fcf3f2] text-[#a9443f]" : active ? "border-[#173d38] bg-[#173d38] text-white" : "border-[#d7e0d8] bg-white text-[#52665c]";
  return <button type="button" aria-pressed={active} onClick={onClick} className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 ${styles}`}>{children}</button>;
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-3 py-3"><dt className="text-[#71817b]">{label}</dt><dd className="text-end font-bold text-[#173d38]">{value}</dd></div>;
}
