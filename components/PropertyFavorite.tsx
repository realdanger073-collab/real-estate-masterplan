"use client";
import { useEffect, useState } from "react";

import { favoriteStorageKey, favoritesChanged, readFavorites } from "@/lib/property-selection";

export default function PropertyFavorite({ id, ar }: { id: string; ar: boolean }) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const sync = () => { setSaved(readFavorites().includes(id)); setReady(true); };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(favoritesChanged, sync);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener(favoritesChanged, sync); };
  }, [id]);
  function toggle() {
    const ids = readFavorites();
    const next = ids.includes(id) ? ids.filter(item => item !== id) : [id, ...ids].slice(0, 200);
    try { localStorage.setItem(favoriteStorageKey, JSON.stringify(next)); window.dispatchEvent(new Event(favoritesChanged)); setError(false); }
    catch { setError(true); }
  }
  return <div className="mt-3">
    <button type="button" disabled={!ready} aria-pressed={saved} onClick={toggle} className="w-full rounded-full border border-[#174D70]/25 px-5 py-3 text-sm font-semibold text-[#174D70] disabled:opacity-50">
      {saved ? (ar ? "♥ إزالة من المفضلة" : "♥ Remove favorite") : (ar ? "♡ إضافة للمفضلة" : "♡ Add to favorites")}
    </button>
    {error && <p role="alert" className="mt-2 text-sm">{ar ? "تعذر الحفظ على هذا الجهاز" : "Unable to save on this device"}</p>}
  </div>;
}
