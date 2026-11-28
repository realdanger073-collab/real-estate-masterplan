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
  const [selectedId, setSelectedId] = useState<string | null>(null);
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
  const shown = filteredPlots.length;
  const nf = new Intl.NumberFormat(locale);

  useEffect(() => {
    if (!selectedId) return;
    // Wait for the selected details to render before moving focus or scrolling.
    detailsHeadingRef.current?.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 1023px)").matches) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      panelRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    }
  }, [selectedId]);

  function handleSelect(id: string) {
    setSelectedId(id);
  }

  function handleFilter(next: Filter) {
    setFilter(next);
    // A selected plot that no longer matches the filter is cleared.
    if (next !== "all" && selected && selected.status !== next) setSelectedId(null);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section aria-labelledby="map-heading" className="min-w-0">
        <h2 id="map-heading" className="sr-only">
          {t.mapLabel}
        </h2>

        <div className="mb-4">
          <label htmlFor="plot-search" className="mb-2 block text-sm font-semibold">{t.searchLabel}</label>
          <div className="relative max-w-sm">
            <input
              id="plot-search"
              type="search"
              value={search}
              onChange={(event) => {
                const value = event.target.value;
                setSearch(value);
                const query = value.trim().toLocaleLowerCase(locale);
                const matchesSelected =
                  selected &&
                  (selected.label.toLocaleLowerCase(locale).includes(query) ||
                    selected.block.toLocaleLowerCase(locale).includes(query));
                if (selected && !matchesSelected) setSelectedId(null);
              }}
              placeholder={t.searchPlaceholder}
              aria-controls="masterplan-map"
              autoComplete="off"
              maxLength={40}
              className="w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-sm outline-none transition focus:border-sea focus:ring-2 focus:ring-sea/20"
              dir="auto"
            />
          </div>
        </div>
        <div role="group" aria-label={t.filterLabel} className="mb-4 flex flex-wrap gap-2">
          <FilterButton active={filter === "all"} onClick={() => handleFilter("all")}>
            {t.filterAll} ({nf.format(plots.length)})
          </FilterButton>
          {STATUSES.map((s) => (
            <FilterButton key={s} active={filter === s} onClick={() => handleFilter(s)}>
              {dict.status[s]} ({nf.format(counts[s])})
            </FilterButton>
          ))}
        </div>

        <div id="masterplan-map" className="overflow-hidden rounded-2xl border border-ink/10 bg-white p-2 sm:p-3">
          <PlotMap
            plots={filteredPlots}
            statusLabels={dict.status}
            ariaLabel={t.mapLabel}
            onSelect={handleSelect}
            selectedId={selectedId}
            activeStatus="all"
            controlsLabels={t.mapControls}
          />
        </div>
        <p className="mt-2 px-1 text-xs text-ink-soft">{t.mapInteractionHint}</p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2" aria-label={t.legend}>
            {STATUSES.map((s) => (
              <StatusChip key={s} status={s} label={dict.status[s] + " (" + nf.format(counts[s]) + ")"} />
            ))}
          </div>
          <p aria-live="polite">
            {nf.format(shown)} {t.summary}
          </p>
        </div>
        {filteredPlots.length === 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white p-4" role="status">
            <p className="text-sm text-ink-soft">{t.noSearchResults}</p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("all");
                setSelectedId(null);
              }}
              className="rounded-full border border-ink/25 px-4 py-2 text-sm font-semibold hover:bg-stone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
            >
              {t.clearFilters}
            </button>
          </div>
        )}
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          <DemoBadge label={dict.demo.badge} /> {t.schematicNote}
        </p>
      </section>

      <aside ref={panelRef} aria-live="polite" className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          {selected ? (
            <div>
              <div className="flex items-start justify-between gap-3">
                <h2 ref={detailsHeadingRef} tabIndex={-1} className="text-xl font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sea">{t.detailsTitle}</h2>
                <DemoBadge label={dict.demo.badge} />
              </div>

              <dl className="mt-5 divide-y divide-ink/10 text-sm">
                <Row label={t.plotNumber} value={selected.label} />
                <Row label={t.block} value={selected.block} />
                <Row label={t.area} value={`${nf.format(selected.areaM2)} ${t.areaUnit}`} />
                <Row
                  label={t.price}
                  value={selected.price === null ? t.priceOnRequest : `${nf.format(selected.price)} ${t.currency}`}
                />
                <div className="flex items-center justify-between py-3">
                  <dt className="text-ink-soft">{t.status}</dt>
                  <dd>
                    <StatusChip status={selected.status} label={dict.status[selected.status]} />
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-col gap-2">
                {selected.status === "sold" ? (
                  <p className="text-sm text-ink-soft">{t.inquireDisabledHint}</p>
                ) : (
                  <Link
                    href={`/${locale}#contact`}
                    className="rounded-full bg-sea px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-sea-deep"
                  >
                    {t.inquire}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="rounded-full border border-ink/25 px-5 py-2.5 text-sm font-medium hover:bg-stone"
                >
                  {t.close}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-lg font-bold">{t.emptyTitle}</h2>
              <p className="mt-2 text-sm text-ink-soft">{t.emptyText}</p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
        active ? "border-ink bg-ink text-paper" : "border-ink/25 hover:bg-stone"
      }`}
    >
      {children}
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-3">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
