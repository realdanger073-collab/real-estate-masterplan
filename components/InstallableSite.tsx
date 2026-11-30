"use client";

import { useEffect } from "react";

export function InstallableSite() {
  useEffect(() => {
    if ("serviceWorker" in navigator) void navigator.serviceWorker.register("/awaed-sw.js").catch(() => {});
  }, []);
  return null;
}
