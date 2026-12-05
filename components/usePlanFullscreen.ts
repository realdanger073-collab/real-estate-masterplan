"use client";

import { useEffect, useState, type RefObject } from "react";

export function usePlanFullscreen(container: RefObject<HTMLElement | null>) {
  const [native, setNative] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    function sync() {
      setNative(document.fullscreenElement === container.current);
    }
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [container]);

  useEffect(() => {
    if (!expanded) return;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    function close(event: KeyboardEvent) {
      if (event.key === "Escape" && !container.current?.querySelector("dialog[open]")) {
        setExpanded(false);
      }
    }
    document.addEventListener("keydown", close);
    return () => {
      document.documentElement.style.overflow = overflow;
      document.removeEventListener("keydown", close);
    };
  }, [container, expanded]);

  async function toggle() {
    if (native) {
      await document.exitFullscreen();
      return;
    }
    if (expanded) {
      setExpanded(false);
      return;
    }
    const element = container.current;
    if (document.fullscreenEnabled && element?.requestFullscreen) {
      try {
        await element.requestFullscreen();
        return;
      } catch {
        // Safari and embedded clients may expose the API but reject the request.
      }
    }
    setExpanded(true);
  }

  return {
    fullscreen: native || expanded,
    toggleFullscreen: toggle,
    fullscreenClass: expanded
      ? "fixed inset-0 z-[100] overflow-auto overscroll-contain rounded-none bg-white p-4"
      : "fullscreen:overflow-auto fullscreen:overscroll-contain fullscreen:bg-white fullscreen:p-4",
  };
}
