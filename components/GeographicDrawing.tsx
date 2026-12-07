"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ExpressionSpecification, Map as MapInstance } from "maplibre-gl";
import type { Locale } from "@/lib/i18n";
import type { PlanDrawing } from "@/data/local-project-plans";
import { projectDrawing } from "@/lib/project-drawing";
import images from "@/data/plan-satellite.json";
import { PlanMapControls, SatelliteCredit, showSatellite, type SatelliteImage } from "./PlanMapControls";

type Drawing = PlanDrawing & { geographic: NonNullable<PlanDrawing["geographic"]> };
const palette: ExpressionSpecification = ["match", ["get", "kind"], "boundary", "#f5eed9", "facility", "#a6bc98", "shop", "#bad0da",
  "parking", "#e3ebef", "access", "#f1dfb4", "plot", "#f4e8cd", "#dfebe8"];

export function GeographicDrawing({ plan, locale, matching, active, onSelect, onUnavailable, fullscreen, toggleFullscreen }: {
  plan: Drawing; locale: Locale; matching: number[]; active: number;
  onSelect: (index: number) => void; onUnavailable: () => void;
  fullscreen: boolean; toggleFullscreen: () => void;
}) {
  const arabic = locale === "ar";
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef({ matching, active, onSelect, onUnavailable });
  latest.current = { matching, active, onSelect, onUnavailable };
  const [map, setMap] = useState<MapInstance>();
  const [satellite, setSatellite] = useState(false);
  const candidate = plan.geographic.imagery === "riwa-candidate";
  const image = plan.geographic.imagery === "riwa-candidate" ? undefined : images[plan.geographic.imagery] as SatelliteImage;
  const drawing = useMemo(() => projectDrawing(plan, arabic ? 0 : 1), [plan, arabic]);

  useEffect(() => {
    let disposed = false;
    let instance: MapInstance | undefined;
    import("maplibre-gl").then(({ Map, NavigationControl, getRTLTextPluginStatus, setRTLTextPlugin }) => {
      if (disposed || !host.current) return;
      if (arabic && getRTLTextPluginStatus() === "unavailable") {
        void setRTLTextPlugin("/vendor/mapbox-gl-rtl-text.js", true).catch(() => {});
      }
      const current = new Map({
        container: host.current,
        bounds: drawing.bounds,
        fitBoundsOptions: { padding: { top: 65, bottom: 28, left: 20, right: 40 }, maxZoom: 18.5 },
        maxZoom: 22, renderWorldCopies: false, pitchWithRotate: false, dragRotate: false,
        style: candidate ? "https://tiles.openfreemap.org/styles/liberty" : {
          version: 8,
          glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
          sources: {},
          layers: [{ id: "paper", type: "background", paint: { "background-color": "#F6F2E8" } }],
        },
        locale: arabic ? { "NavigationControl.ZoomIn": "تكبير", "NavigationControl.ZoomOut": "تصغير", "Map.Title": "المخطط الهندسي" } : { "Map.Title": "Engineering plan" },
      });
      instance = current;
      current.touchZoomRotate.disableRotation();
      current.addControl(new NavigationControl({ showCompass: false }), "top-right");
      current.once("load", () => {
        current.addSource("linework", { type: "geojson", data: drawing.linework });
        current.addSource("drawing", { type: "geojson", data: drawing.features, promoteId: "index" });
        current.addLayer({ id: "features", type: "fill", source: "drawing", filter: ["==", ["geometry-type"], "Polygon"],
          paint: { "fill-color": palette, "fill-opacity": ["case", ["boolean", ["feature-state", "dim"], false], .18, .87] } });
        current.addLayer({ id: "survey-lines", type: "line", source: "linework",
          layout: { "line-join": "round", "line-cap": "round" },
          paint: { "line-color": "#39576A", "line-opacity": .75, "line-width": ["interpolate", ["linear"], ["zoom"], 16, .65, 20, 1.1] } });
        current.addLayer({ id: "feature-lines", type: "line", source: "drawing", filter: ["==", ["geometry-type"], "Polygon"],
          layout: { "line-join": "round" }, paint: { "line-color": ["case", ["boolean", ["feature-state", "active"], false], "#B38107", "#042A46"],
            "line-width": ["case", ["boolean", ["feature-state", "active"], false], 3, 1.25] } });
        current.addLayer({ id: "pins", type: "circle", source: "drawing", filter: ["all", ["==", ["geometry-type"], "Point"], ["==", ["get", "pointOnly"], true]],
          paint: { "circle-radius": 4, "circle-color": "#F7CE1C", "circle-stroke-width": 1, "circle-stroke-color": "#042A46",
            "circle-opacity": ["case", ["boolean", ["feature-state", "dim"], false], .2, 1] } });
        current.addLayer({ id: "names", type: "symbol", source: "drawing", filter: ["==", ["geometry-type"], "Point"],
          layout: { "text-field": ["step", ["zoom"], ["get", "label"], 19, ["case", ["==", ["get", "area"], ""], ["get", "label"], ["concat", ["get", "label"], "\n", ["get", "area"]]]],
            "text-font": ["Noto Sans Bold"], "text-size": ["interpolate", ["linear"], ["zoom"], 16, 10, 21, 15],
            "text-padding": 4, "text-allow-overlap": false, "text-max-width": 10 },
          paint: { "text-color": "#111827", "text-halo-color": "#fffdfa", "text-halo-width": 1.25 } });
        current.on("click", ["features", "pins", "names"], event => {
          const row = event.features?.find(f => f.properties.kind !== "boundary") ?? event.features?.[0];
          const index = row?.properties.index;
          if (typeof index === "number" && latest.current.matching.includes(index)) latest.current.onSelect(index);
        });
        current.on("mouseenter", ["features", "pins", "names"], () => { current.getCanvas().style.cursor = "pointer"; });
        current.on("mouseleave", ["features", "pins", "names"], () => { current.getCanvas().style.cursor = ""; });
        setMap(current);
      });
    }).catch(() => { if (!disposed) latest.current.onUnavailable(); });
    return () => { disposed = true; instance?.remove(); };
  }, [drawing, arabic, candidate]);

  useEffect(() => {
    if (!map) return;
    const visible = new Set(matching);
    plan.regions.forEach((_, index) => map.setFeatureState({ source: "drawing", id: index }, { dim: !visible.has(index), active: index === active }));
    map.setFilter("names", ["all", ["==", ["geometry-type"], "Point"], ["in", ["get", "index"], ["literal", matching]]]);
  }, [map, matching, active, plan.regions]);

  useEffect(() => {
    if (!map) return;
    if (image) showSatellite(map, image, satellite, "features");
    map.setPaintProperty("features", "fill-opacity", ["case", ["boolean", ["feature-state", "dim"], false], .15, satellite ? .43 : .87]);
  }, [map, image, satellite]);

  return <div className="awaed-plan-frame absolute inset-0 isolate overflow-hidden rounded-xl border border-stone bg-[#F6F2E8]" data-plan-mode={satellite ? "satellite" : "engineering"}>
    <div ref={host} role="region" aria-label={candidate ? (arabic ? "المخطط الجغرافي التقديري" : "Estimated geographic plan") : (arabic ? "المخطط المسند جغرافيًا" : "Georeferenced plan")}
      className="h-full w-full" dir="ltr" />
    <PlanMapControls arabic={arabic} satellite={satellite} toggleSatellite={image ? () => setSatellite(value => !value) : undefined}
      ready={!!map} fullscreen={fullscreen} toggleFullscreen={toggleFullscreen} />
    {satellite && image && <SatelliteCredit image={image} />}
  </div>;
}
