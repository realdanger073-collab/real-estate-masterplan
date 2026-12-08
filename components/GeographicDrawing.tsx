"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ExpressionSpecification, Map as MapInstance } from "maplibre-gl";
import type { Locale } from "@/lib/i18n";
import type { PlanDrawing } from "@/data/local-project-plans";
import { projectDrawing } from "@/lib/project-drawing";
import images from "@/data/plan-satellite.json";
import { PlanMapControls, SatelliteCredit, showSatellite, addPlotNumberImages, plotNumberLayout, densePlotNumberLayout, engineeringBasemap, engineeringPaper, styleEngineeringBasemap, type SatelliteImage } from "./PlanMapControls";

type Drawing = PlanDrawing & { geographic: NonNullable<PlanDrawing["geographic"]> };
const palette: ExpressionSpecification = ["match", ["get", "kind"],
  "boundary", "#F7F3E9",
  "facility", ["match", ["get", "facility"], "mosque", "#7E9C9E", "garden", "#579A81", "school", "#B8799C", "#B8799C"],
  "plot", ["case", ["boolean", ["get", "commercial"], false], "#C3D5E3", "#579A81"],
  "shop", "#B8799C", "parking", "#DDE5E8", "access", "#FFFDF7", "component", "#7E9C9E", "#E4DCC7"];
const facilityIcons = {
  garden: "M16 3 L6 17 H11 L4 25 H14 V30 H18 V25 H28 L21 17 H26 Z",
  mosque: "M5 29 V17 H9 V12 H12 V17 H14 V13 Q16 6 21 13 V17 H24 V5 H27 V29 Z M17 29 V22 H21 V29 Z",
  school: "M4 5 H28 V29 H4 Z M9 10 H13 V14 H9 Z M19 10 H23 V14 H19 Z M9 19 H13 V23 H9 Z M19 19 H23 V23 H19 Z",
  service: "M3 9 H29 L26 3 H6 Z M5 12 H27 V29 H5 Z M10 17 H22 V29 H10 Z",
  health: "M12 4 H20 V12 H28 V20 H20 V28 H12 V20 H4 V12 H12 Z",
};

export function GeographicDrawing({ plan, locale, matching, active, onSelect, onUnavailable, fullscreen, toggleFullscreen, sidewalkVisible = false, showBlocks = false }: {
  plan: Drawing; locale: Locale; matching: number[]; active: number;
  onSelect: (index: number) => void; onUnavailable: () => void;
  fullscreen: boolean; toggleFullscreen: () => void; sidewalkVisible?: boolean; showBlocks?: boolean;
}) {
  const arabic = locale === "ar";
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef({ matching, active, onSelect, onUnavailable });
  latest.current = { matching, active, onSelect, onUnavailable };
  const [map, setMap] = useState<MapInstance>();
  const currentMap = useRef<MapInstance | undefined>(undefined);
  const [satellite, setSatellite] = useState(false);
  const [basemap, setBasemap] = useState("loading");
  const candidate = plan.geographic.imagery === "riwa-candidate";
  const local = plan.geographic.imagery === "local-engineering";
  // Only use project-specific images with verified full coverage.
  const image = plan.geographic.imagery === "dhahban" || plan.geographic.imagery === "al-bashayer" || plan.geographic.imagery === "riwa"
    ? images[plan.geographic.imagery] as SatelliteImage : undefined;
  // Server-action revalidation can send a fresh object with identical geometry.
  // Keep the map instance alive across lead submissions and guard stale effects.
  const geometryKey = useMemo(() => JSON.stringify(plan), [plan]);
  const stablePlan = useRef<{ key: string; value: Drawing }>({ key: geometryKey, value: plan });
  if (stablePlan.current.key !== geometryKey) stablePlan.current = { key: geometryKey, value: plan };
  const drawing = useMemo(() => projectDrawing(stablePlan.current.value, arabic ? 0 : 1), [geometryKey, arabic]);

  useEffect(() => {
    let disposed = false;
    let instance: MapInstance | undefined;
    const timeout = window.setTimeout(() => { if (!disposed && !instance?.loaded()) latest.current.onUnavailable(); }, 15000);
    const controller = new AbortController();
    const style = local ? Promise.resolve(engineeringPaper()) : fetch(engineeringBasemap, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(4500)]) })
      .then(async response => { if (!response.ok) throw new Error("Base map unavailable"); return response.json(); })
      .catch(() => engineeringPaper());
    Promise.all([import("maplibre-gl"), style]).then(([{ Map, NavigationControl, getRTLTextPluginStatus, setRTLTextPlugin }, baseStyle]) => {
      if (disposed || !host.current) return;
      if (arabic && getRTLTextPluginStatus() === "unavailable") {
        void setRTLTextPlugin("/vendor/mapbox-gl-rtl-text.js", true).catch(() => {});
      }
      const current = new Map({
        container: host.current,
        bounds: drawing.bounds,
        fitBoundsOptions: { padding: { top: 60, bottom: 30, left: local ? 26 : 12, right: local ? 26 : 12 }, maxZoom: 18.5 },
        maxZoom: 22, renderWorldCopies: false, pitchWithRotate: false, dragRotate: false,
        attributionControl: local ? false : undefined,
        style: baseStyle,
        locale: arabic ? { "NavigationControl.ZoomIn": "تكبير", "NavigationControl.ZoomOut": "تصغير", "Map.Title": "المخطط الهندسي" } : { "Map.Title": "Engineering plan" },
      });
      instance = current;
      currentMap.current = current;
      current.touchZoomRotate.disableRotation();
      current.addControl(new NavigationControl({ showCompass: false }), "top-right");
      current.once("load", () => {
        if (disposed) return;
        window.clearTimeout(timeout);
        styleEngineeringBasemap(current);
        setBasemap(local ? "local" : Object.keys(current.getStyle().sources).length ? "openfreemap" : "paper-fallback");
        current.addSource("linework", { type: "geojson", data: drawing.linework });
        current.addSource("sidewalks", { type: "geojson", data: drawing.sidewalks });
        for (const [name, path] of Object.entries(facilityIcons)) {
          const canvas = document.createElement("canvas"); canvas.width = canvas.height = 64;
          const ctx = canvas.getContext("2d");
          if (ctx) { ctx.scale(2,2); ctx.fillStyle="#fff"; ctx.fill(new Path2D(path),"evenodd"); current.addImage("facility-"+name,ctx.getImageData(0,0,64,64),{pixelRatio:2}); }
        }
        current.addSource("drawing", { type: "geojson", data: drawing.features, promoteId: "index" });
        current.addLayer({ id: "features", type: "fill", source: "drawing", filter: ["==", ["geometry-type"], "Polygon"],
          paint: { "fill-color": palette, "fill-opacity": ["case", ["boolean", ["feature-state", "dim"], false], .18, .87] } });
        current.addLayer({ id: "survey-lines", type: "line", source: "linework",
          layout: { "line-join": "round", "line-cap": "round" },
          paint: { "line-color": local ? "#A68B48" : "#BAA47B", "line-opacity": .8, "line-width": ["interpolate", ["linear"], ["zoom"], 16, .7, 20, 1.4] } });
        current.addLayer({ id: "sidewalk-casing", type: "line", source: "sidewalks", layout: {visibility:"none", "line-join":"round", "line-cap":"round"},
          paint: {"line-color":"#BAA47B","line-width":["interpolate",["linear"],["zoom"],15,2,19,5,22,8]} });
        current.addLayer({ id: "sidewalk-bed", type: "line", source: "sidewalks", layout: {visibility:"none", "line-join":"round", "line-cap":"round"},
          paint: {"line-color":"#FFFDF7","line-width":["interpolate",["linear"],["zoom"],15,1,19,3,22,5]} });
        current.addLayer({ id: "feature-lines", type: "line", source: "drawing", filter: ["==", ["geometry-type"], "Polygon"],
          layout: { "line-join": "round" }, paint: { "line-color": ["case", ["boolean", ["feature-state", "active"], false], "#042A46", "#A68B48"],
            "line-width": ["case", ["boolean", ["feature-state", "active"], false], 3, 1.25] } });
        current.addLayer({ id: "pins", type: "circle", source: "drawing", filter: ["all", ["==", ["geometry-type"], "Point"], ["==", ["get", "pointOnly"], true]],
          paint: { "circle-radius": 4, "circle-color": "#F7CE1C", "circle-stroke-width": 1, "circle-stroke-color": "#042A46",
            "circle-opacity": ["case", ["boolean", ["feature-state", "dim"], false], .2, 1] } });
        current.addLayer({ id: "facility-icons", type: "symbol", source: "drawing",
          filter: ["all", ["==", ["geometry-type"], "Point"], ["==", ["get","kind"], "facility"]],
          layout: {"icon-image":["concat","facility-",["get","facility"]],"icon-size":["interpolate",["linear"],["zoom"],14,.5,17,.7,20,.9],"icon-allow-overlap":false},
        });
        current.addLayer({ id: "names", type: "symbol", source: "drawing", filter: ["all", ["==", ["geometry-type"], "Point"], ["==", ["get", "number"], ""]],
          layout: { "text-field": ["step", ["zoom"], ["get", "label"], 17.5, ["case", ["==", ["get", "area"], ""], ["get", "label"], ["concat", ["get", "label"], "\n", ["get", "area"]]]],
            "text-font": ["Noto Sans Bold"], "text-size": ["interpolate", ["linear"], ["zoom"], 13, 10, 17, 12, 21, 16],
            "text-padding": 2, "text-allow-overlap": false, "text-max-width": local ? 7 : 10, "text-variable-anchor": ["center","top","bottom","left","right"], "text-radial-offset": 0.3 },
          paint: { "text-color": "#000000", "text-halo-color": "#fffdfa", "text-halo-width": 1.25 } });
        addPlotNumberImages(current, drawing.features.features.map(f => String(f.properties?.number ?? "")));
        current.addLayer({ id: "plot-areas", type: "symbol", source: "drawing", minzoom: 19, filter: ["all", ["==", ["geometry-type"], "Point"], ["==", ["get", "kind"], "plot"], ["!=", ["get", "area"], ""]], layout: { "text-field": ["get", "area"], "text-font": ["Noto Sans Bold"], "text-size": 10, "text-anchor": "top", "text-offset": [0, 1.1], "text-padding": 1 }, paint: { "text-color": "#000000", "text-halo-color": "#FFFDF7", "text-halo-width": 1 } });
        current.addLayer({ id: "plot-numbers", type: "symbol", source: "drawing", filter: ["all", ["==", ["geometry-type"], "Point"], ["!=", ["get", "number"], ""]], layout: plan.regions.length > 100 ? densePlotNumberLayout : plotNumberLayout });
        current.on("click", ["features", "pins", "names", "facility-icons", "plot-numbers"], event => {
          const row = event.features?.find(f => f.properties.kind !== "boundary") ?? event.features?.[0];
          const index = row?.properties.index;
          if (typeof index === "number" && latest.current.matching.includes(index)) latest.current.onSelect(index);
        });
        current.on("mouseenter", ["features", "pins", "names", "facility-icons", "plot-numbers"], () => { current.getCanvas().style.cursor = "pointer"; });
        current.on("mouseleave", ["features", "pins", "names", "facility-icons", "plot-numbers"], () => { current.getCanvas().style.cursor = ""; });
        current.on("idle", () => { if (host.current) host.current.dataset.plotNumbersRendered = String(new Set(current.queryRenderedFeatures({ layers: ["plot-numbers"] }).map(f => f.properties.number)).size); });
        setMap(current);
      });
    }).catch(() => { if (!disposed) latest.current.onUnavailable(); });
    return () => { disposed = true; controller.abort(); window.clearTimeout(timeout); if (currentMap.current === instance) currentMap.current = undefined; instance?.remove(); };
  }, [drawing, arabic, candidate, local]);

  useEffect(() => {
    if (!map || currentMap.current !== map || !map.getSource("drawing")) return;
    const visible = new Set(matching);
    plan.regions.forEach((_, index) => map.setFeatureState({ source: "drawing", id: index }, { dim: !visible.has(index), active: index === active }));
    map.setFilter("names", ["all", ["==", ["geometry-type"], "Point"], ["in", ["get", "index"], ["literal", matching]],
      (local ? ["!=", ["get","kind"], "boundary"] : ["!=", ["get","kind"], "facility"]), ["==", ["get","number"], ""], (showBlocks ? true : ["!=", ["get","kind"], "block"]) ] as ExpressionSpecification);
    const plotFilter = ["all", ["==", ["geometry-type"], "Point"], ["!=", ["get", "number"], ""], ["in", ["get", "index"], ["literal", matching]]] as ExpressionSpecification;
    map.setFilter("plot-numbers", plotFilter);
    map.setFilter("plot-areas", ["all", plotFilter, ["==", ["get", "kind"], "plot"], ["!=", ["get", "area"], ""]]);
    map.setFilter("pins", ["all", ["==", ["geometry-type"], "Point"], ["==", ["get","pointOnly"], true], ["in", ["get","index"], ["literal",matching]], (showBlocks ? true : ["!=", ["get","kind"], "block"])] as ExpressionSpecification);
    map.setFilter("facility-icons", ["all", ["==", ["geometry-type"], "Point"], ["==", ["get","kind"], "facility"], ["in", ["get","index"], ["literal",matching]]]);
  }, [map, matching, active, plan.regions, showBlocks, local]);

  useEffect(() => {
    if (!map || currentMap.current !== map || !map.getSource("drawing")) return;
    for (const id of ["sidewalk-casing","sidewalk-bed"]) map.setLayoutProperty(id,"visibility",sidewalkVisible?"visible":"none");
  }, [map, sidewalkVisible]);
  useEffect(() => { if (map && currentMap.current === map) { const observer = new ResizeObserver(()=>map.resize()); if(host.current)observer.observe(host.current); return ()=>observer.disconnect(); } }, [map]);

  useEffect(() => {
    if (!map || currentMap.current !== map || !map.getSource("drawing")) return;
    if (image) showSatellite(map, image, satellite, "features");
    map.setPaintProperty("features", "fill-opacity", ["case", ["boolean", ["feature-state", "dim"], false], .15, ["==", ["get", "kind"], "boundary"], satellite ? .08 : .12, satellite ? .43 : .92]);
  }, [map, image, satellite]);

  return <div className="awaed-plan-frame absolute inset-0 isolate overflow-hidden bg-[#F7F3E9]" data-plan-mode={satellite ? "satellite" : "engineering"}
    data-testid="unified-plan-map" data-basemap={basemap} data-map-ready={!!map} data-matched-count={matching.length}
    data-polygon-count={drawing.features.features.filter(f=>f.geometry.type==="Polygon").length}
    data-sidewalk-count={sidewalkVisible ? drawing.sidewalks.features.length : 0}>
    <div ref={host} role="region" aria-label={local ? (arabic ? "المخطط الهندسي المحلي" : "Local engineering plan") : candidate ? (arabic ? "المخطط الجغرافي التقديري" : "Estimated geographic plan") : (arabic ? "المخطط المسند جغرافيًا" : "Georeferenced plan")}
      className="h-full w-full" dir="ltr" />
    <PlanMapControls arabic={arabic} satellite={satellite} toggleSatellite={image ? () => setSatellite(value => !value) : undefined}
      ready={!!map} fullscreen={fullscreen} toggleFullscreen={toggleFullscreen} />
    {satellite && image && <SatelliteCredit image={image} />}
  </div>;
}
