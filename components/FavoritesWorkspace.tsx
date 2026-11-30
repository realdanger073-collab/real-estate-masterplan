"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PropertyFavorite from "./PropertyFavorite";
import { ParcelFacts } from "./ParcelFacts";
import { favoritesChanged, readFavorites } from "@/lib/property-selection";
import type { Parcel } from "@/lib/parcel-plan";

export function FavoritesWorkspace({ locale }: { locale: "ar" | "en" }) {
  const ar = locale === "ar";
  const [rows, setRows] = useState<Parcel[]>([]);
  const [selection, setSelection] = useState<string[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    let request: AbortController | undefined;
    async function load() {
      request?.abort();
      const current = new AbortController();
      request = current;
      const saved = readFavorites();
      if (!saved.length) { setRows([]); setSelection([]); setState("ready"); return; }
      setState("loading");
      try {
        const query = new URLSearchParams(saved.map((id) => ["id", id]));
        const response = await fetch("/api/public-properties?" + query, { signal: current.signal });
        if (!response.ok) throw new Error();
        const list: Parcel[] = await response.json();
        if (!active || current.signal.aborted) return;
        const byId = new Map(list.map((row) => [row.id, row]));
        setRows(saved.flatMap((id) => byId.get(id) ?? []));
        setSelection((previous) => previous.filter((id) => byId.has(id)));
        setState("ready");
      } catch {
        if (active && !current.signal.aborted) setState("error");
      }
    }
    void load();
    window.addEventListener(favoritesChanged, load);
    window.addEventListener("storage", load);
    return () => { active = false; request?.abort(); window.removeEventListener(favoritesChanged, load); window.removeEventListener("storage", load); };
  }, [reload]);

  const selected = selection.flatMap((id) => rows.find((row) => row.id === id) ?? []);
  if (state === "loading") return <p role="status">{ar ? "جارٍ تحميل المفضلة…" : "Loading favorites…"}</p>;
  if (state === "error") return <div role="alert">{ar ? "تعذر تحميل المفضلة." : "Favorites could not be loaded."} <button className="underline" onClick={() => setReload(reload + 1)}>{ar ? "إعادة المحاولة" : "Retry"}</button></div>;
  if (!rows.length) return <p>{ar ? "لا توجد عقارات منشورة في المفضلة." : "There are no published listings in your favorites."} <Link className="underline" href={`/${locale}/properties`}>{ar ? "تصفح العقارات" : "Browse listings"}</Link></p>;

  return <>
    <p role="status" className="mb-4">{ar ? `حدد حتى ثلاث قطع للمقارنة (${selected.length}/3).` : `Select up to three plots to compare (${selected.length}/3).`}</p>
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map((row) => <li className="rounded-2xl border border-stone bg-white p-4" key={row.id}>
      <Link className="block font-bold underline" href={`/${locale}/properties/${row.id}`}>{row.title || `${ar ? "قطعة" : "Plot"} ${row.plot_number} · ${row.block_number}`}</Link>
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={selection.includes(row.id)} disabled={selection.length >= 3 && !selection.includes(row.id)} onChange={(event) => {
          const checked = event.target.checked;
          setSelection((previous) => checked ? [...previous, row.id].slice(0, 3) : previous.filter((id) => id !== row.id));
        }} />{ar ? "إضافة للمقارنة" : "Add to comparison"}
      </label>
      <PropertyFavorite id={row.id} ar={ar} />
    </li>)}</ul>
    {selected.length > 1 && <section className="mt-8">
      <h2 className="mb-4 text-xl font-bold">{ar ? "مقارنة القطع" : "Compare plots"}</h2>
      <div className="grid gap-4 md:grid-cols-3">{selected.map((row) => <article className="rounded-2xl border border-stone bg-white p-4" key={row.id}>
        <h3 className="mb-4 font-bold">{row.title || row.plot_number}</h3><ParcelFacts locale={locale} parcel={row} />
      </article>)}</div>
    </section>}
  </>;
}
