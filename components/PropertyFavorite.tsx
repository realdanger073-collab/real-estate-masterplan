"use client";
import { useEffect, useState } from "react";

const key = "awaed:favorites:v1";
function read(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string").slice(0, 200) : [];
  } catch { return []; }
}
export default function PropertyFavorite({ id, ar }: { id: string; ar: boolean }) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const sync = () => { setSaved(read().includes(id)); setReady(true); };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [id]);
  function toggle() {
    const ids = read();
    const next = ids.includes(id) ? ids.filter(item => item !== id) : [id, ...ids].slice(0, 200);
    try { localStorage.setItem(key, JSON.stringify(next)); setSaved(next.includes(id)); setError(false); }
    catch { setError(true); }
  }
  return <div className="mt-3">
    <button type="button" disabled={!ready} aria-pressed={saved} onClick={toggle} className="w-full rounded-full border border-[#174D70]/25 px-5 py-3 text-sm font-semibold text-[#174D70] disabled:opacity-50">
      {saved ? (ar ? "♥ إزالة من المفضلة" : "♥ Remove favorite") : (ar ? "♡ إضافة للمفضلة" : "♡ Add to favorites")}
    </button>
    {error && <p role="alert" className="mt-2 text-sm">{ar ? "تعذر الحفظ على هذا الجهاز" : "Unable to save on this device"}</p>}
  </div>;
}
