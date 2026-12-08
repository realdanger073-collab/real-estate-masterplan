"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapInstance, StyleSpecification } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import images from "@/data/plan-satellite.json";
import { PlanMapControls, SatelliteCredit, showSatellite, styleEngineeringBasemap, engineeringPaper, type SatelliteImage } from "./PlanMapControls";
import { usePlanFullscreen } from "./usePlanFullscreen";
import { parcelStatuses, type Parcel, type Position } from "@/lib/parcel-plan";

const style = "https://tiles.openfreemap.org/styles/liberty";
const fallbackStyle: StyleSpecification = engineeringPaper();
const parcelSource = "awaed-parcels";
const fillLayer = "awaed-parcel-fill";
const image = images.jeddah as SatelliteImage;
type ReferencePoint = { id: number; lng: number; lat: number };
export type ProjectMarker = { key: string; name: string; position: Position; href: string };
const noReference: ReferencePoint[] = [];
const noProjects: ProjectMarker[] = [];

export function Roadmap({ locale, parcels, projectParcels, onSelect, activeParcelId, reference = noReference, projects = noProjects, selectedProject, overview = false }: {
  locale: "ar" | "en";
  parcels: Parcel[];
  projectParcels: Parcel[];
  onSelect?: (parcel: Parcel) => void;
  activeParcelId?: string;
  reference?: ReferencePoint[];
  projects?: ProjectMarker[];
  selectedProject?: string;
  overview?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const { fullscreen, toggleFullscreen, fullscreenClass } = usePlanFullscreen(frame);
  const [map, setMap] = useState<MapInstance | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const ar = locale === "ar";
  const [satellite, setSatellite] = useState(false);

  useEffect(() => {
    let disposed = false;
    let instance: MapInstance | undefined;
    const controller = new AbortController();
    const baseStyle = fetch(style, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(7000)]) })
      .then(response => {
        if (!response.ok) throw new Error("Base map style unavailable");
        return response.json() as Promise<StyleSpecification>;
      }).catch(() => fallbackStyle);
    Promise.all([import("maplibre-gl"), baseStyle]).then(([{ Map, NavigationControl, AttributionControl }, style]) => {
      if (disposed || !host.current) return;
      if (style === fallbackStyle) setError(true);
      instance = new Map({
        container: host.current,
        style,
        center: [39.2, 21.65],
        zoom: 9,
        cooperativeGestures: true,
        dragRotate: false,
        attributionControl: false,
        locale: ar ? {
          "NavigationControl.ZoomIn": "تكبير",
          "NavigationControl.ZoomOut": "تصغير",
          "AttributionControl.ToggleAttribution": "مصادر الخريطة",
          "CooperativeGesturesHandler.WindowsHelpText": "استخدم Ctrl مع التمرير لتكبير الخريطة",
          "CooperativeGesturesHandler.MacHelpText": "استخدم ⌘ مع التمرير لتكبير الخريطة",
          "CooperativeGesturesHandler.MobileHelpText": "استخدم إصبعين لتحريك الخريطة",
        } : undefined,
      });
      const current = instance;
      current.touchZoomRotate.disableRotation();
      current.addControl(new NavigationControl({ showCompass: false }), "top-right");
      current.addControl(new AttributionControl({ compact: false }), "bottom-right");
      current.on("error", () => setError(true));
      current.on("load", () => {
        styleEngineeringBasemap(current);
        current.addSource(parcelSource, { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        current.addLayer({
          id: fillLayer, source: parcelSource, type: "fill",
          paint: { "fill-color": ["get", "color"], "fill-opacity": 0.57 },
        });
        current.addLayer({
          id: "awaed-parcel-outline", source: parcelSource, type: "line",
          paint: { "line-color": ["case", ["get", "active"], "#A17D19", "#042A46"],
            "line-width": ["case", ["get", "active"], 3, 1.5] },
        });
        if (style.glyphs) current.addLayer({
          id: "awaed-parcel-label", source: parcelSource, type: "symbol", minzoom: 16,
          layout: { "symbol-placement": "point", "text-field": ["get", "number"], "text-font": ["Noto Sans Regular"], "text-size": 12 },
          paint: { "text-color": "#000000", "text-halo-color": "#FFFFFF", "text-halo-width": 1.5 },
        });
        current.addSource("awaed-reference", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        current.addLayer({
          id: "awaed-reference-point", source: "awaed-reference", type: "circle",
          paint: { "circle-radius": 7, "circle-color": "#F7CE1C", "circle-stroke-color": "#042A46", "circle-stroke-width": 2 },
        });
        setMap(current);
      });
    }).catch(() => { if (!disposed) setError(true); });
    return () => {
      disposed = true;
      controller.abort();
      instance?.remove();
    };
  }, [ar, attempt]);

  useEffect(() => {
    if (!map || !overview) return;
    let disposed = false;
    let markers: import("maplibre-gl").Marker[] = [];
    const entries: { project: ProjectMarker; link: HTMLAnchorElement; leader: HTMLDivElement }[] = [];
    // Preserve exact geographic anchors; move only their screen-space labels.
    const layout = () => {
      const width = map.getContainer().clientWidth, height = map.getContainer().clientHeight;
      const placed: { left: number; top: number; right: number; bottom: number }[] = [];
      for (const { project, link, leader } of entries) {
        const p = map.project(project.position);
        const visible = p.x >= 0 && p.y >= 0 && p.x <= width && p.y <= height;
        link.style.visibility = leader.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;
        const w = link.offsetWidth, h = link.offsetHeight;
        const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
        let best: { x: number; y: number; score: number } | undefined;
        for (const dy of [-32, 32, -76, 76, -120, 120, -164, 164, 0])
          for (const dx of [0, -48, 48, -96, 96, -144, 144]) {
            const x = clamp(p.x + dx, w / 2 + 6, width - w / 2 - 6);
            const y = clamp(p.y + dy, h / 2 + 60, height - h / 2 - (width < 480 ? 65 : 36));
            const box = { left: x - w / 2, right: x + w / 2, top: y - h / 2, bottom: y + h / 2 };
            if (placed.some(b => box.left < b.right + 5 && box.right + 5 > b.left && box.top < b.bottom + 5 && box.bottom + 5 > b.top)) continue;
            const score = Math.hypot(x - p.x, y - p.y);
            if (!best || score < best.score) best = { x, y, score };
          }
        if (!best) { link.style.visibility = leader.style.visibility = "hidden"; continue; }
        const dx = best.x - p.x, dy = best.y - p.y;
        placed.push({ left: best.x - w / 2, right: best.x + w / 2, top: best.y - h / 2, bottom: best.y + h / 2 });
        link.style.transform = "translate(" + (dx - w / 2) + "px," + (dy - h / 2) + "px)";
        leader.style.width = Math.hypot(dx, dy) + "px";
        leader.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
      }
    };
    import("maplibre-gl").then(({ Marker }) => {
      if (disposed) return;
      markers = projects.filter(project => !(project.key === selectedProject && projectParcels.length)).map(project => {
        const root = document.createElement("div");
        root.className = "relative h-0 w-0";
        const dot = document.createElement("span");
        dot.className = "absolute -left-1.5 -top-1.5 size-3 rounded-full border-2 border-[#042A46] bg-[#F7CE1C]";
        dot.setAttribute("aria-hidden", "true");
        const leader = document.createElement("div");
        leader.className = "pointer-events-none absolute left-0 top-0 h-px origin-left bg-[#042A46]";
        leader.setAttribute("aria-hidden", "true");
        const link = document.createElement("a");
        link.href = project.href;
        link.textContent = project.name;
        link.setAttribute("aria-label", project.name);
        link.setAttribute("data-project-map-label", project.key);
        link.dir = ar ? "rtl" : "ltr";
        link.className = "absolute left-0 top-0 inline-flex min-h-11 max-w-[190px] w-max items-center rounded-xl border border-[#042A46] bg-[#FFFDF7] px-2.5 py-1.5 text-xs font-bold text-[#042A46] shadow-sm";
        if (project.key === selectedProject) link.setAttribute("aria-current", "true");
        root.append(leader, dot, link);
        entries.push({ project, link, leader });
        return new Marker({ element: root, anchor: "center" }).setLngLat(project.position).addTo(map);
      });
      map.on("move", layout);
      map.on("resize", layout);
      layout();
      if (selectedProject && projectParcels.length) return;
      const selected = projects.find(project => project.key === selectedProject);
      if (selected) map.flyTo({ center: selected.position, zoom: Math.max(map.getZoom(), 15) });
      else if (projects.length) {
        const lng = projects.map(project => project.position[0]);
        const lat = projects.map(project => project.position[1]);
        map.fitBounds([[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]], { padding: 65, maxZoom: 14 });
      } else map.flyTo({ center: [39.2, 21.65], zoom: 9 });
    });
    return () => {
      disposed = true;
      map.off("move", layout);
      map.off("resize", layout);
      markers.forEach(marker => marker.remove());
    };
  }, [map, overview, projects, selectedProject, projectParcels]);

  useEffect(() => {
    if (!map) return;
    let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity;
    const extend = ([lng, lat]: Position) => {
      west = Math.min(west, lng);
      south = Math.min(south, lat);
      east = Math.max(east, lng);
      north = Math.max(north, lat);
    };
    for (const parcel of projectParcels) {
      const shape = parcel.geometry;
      const polygons = shape?.type === "Polygon" ? [shape.coordinates] : shape?.coordinates ?? [];
      for (const polygon of polygons) polygon[0].forEach(extend);
    }
    reference.forEach(({ lng, lat }) => extend([lng, lat]));
    if (Number.isFinite(west)) map.fitBounds([[west, south], [east, north]], { padding: 42, duration: 0, maxZoom: 19 });
    map.getSource<GeoJSONSource>("awaed-reference")?.setData({
      type: "FeatureCollection",
      features: reference.map(({ id, lng, lat }) => ({
        type: "Feature", id, properties: {}, geometry: { type: "Point", coordinates: [lng, lat] },
      })),
    });
  }, [map, projectParcels, reference, overview]);

  useEffect(() => {
    if (!map) return;
    const byId = new Map(parcels.map(parcel => [parcel.id, parcel]));
    map.getSource<GeoJSONSource>(parcelSource)?.setData({
      type: "FeatureCollection",
      features: parcels.flatMap(parcel => parcel.geometry ? [{
        type: "Feature",
        geometry: parcel.geometry,
        properties: { parcelId: parcel.id, number: parcel.plot_number, active: parcel.id === activeParcelId,
          color: parcelStatuses[parcel.status]?.color ?? parcelStatuses.not_offered.color },
      }] : []),
    });
    const click = map.on("click", fillLayer, event => {
      const parcel = byId.get(event.features?.[0]?.properties.parcelId);
      if (parcel) onSelect?.(parcel);
    });
    const enter = map.on("mouseenter", fillLayer, () => { map.getCanvas().style.cursor = "pointer"; });
    const leave = map.on("mouseleave", fillLayer, () => { map.getCanvas().style.cursor = ""; });
    return () => {
      click.unsubscribe();
      enter.unsubscribe();
      leave.unsubscribe();
    };
  }, [map, parcels, onSelect, activeParcelId]);

  useEffect(() => {
    if (!map) return;
    showSatellite(map, image, satellite, fillLayer);
    map.setPaintProperty(fillLayer, "fill-opacity", satellite ? .45 : .68);
  }, [map, satellite]);

  return (
    <div ref={frame} className={`bg-[#F6F8FA] ${fullscreenClass}`}>
      <div className="awaed-plan-frame relative isolate bg-[#F6F2E8]" dir="ltr" data-plan-mode={satellite ? "satellite" : "engineering"}>
        <PlanMapControls arabic={ar} satellite={satellite} ready={!!map}
          toggleSatellite={() => setSatellite(value => !value)} fullscreen={fullscreen}
          toggleFullscreen={() => void toggleFullscreen()} />
        {satellite && <SatelliteCredit image={image} />}
        <div ref={host} role="region" aria-label={overview ? (ar ? "خريطة مشاريع عوايد" : "Awaed projects map") : (ar ? "خريطة طرق المشروع" : "Project road map")}
          className={fullscreen ? "h-[calc(100dvh-3rem)] w-full" : "h-[26rem] w-full md:h-[34rem]"} />
        {(!map || error) && <div dir={ar ? "rtl" : "ltr"} className="absolute start-3 bottom-10 max-w-[75%] rounded-lg bg-white px-3 py-2 text-sm text-ink shadow">
          <p role={error ? "alert" : "status"}>{error
            ? (ar ? "تعذّر تحميل بعض عناصر الخريطة." : "Some map resources could not load.")
            : (ar ? "جارٍ تحميل الخريطة…" : "Loading the map…")}</p>
          {error && <button type="button" className="mt-1 font-semibold underline" onClick={() => {
            setMap(null);
            setError(false);
            setAttempt(value => value + 1);
          }}>{ar ? "إعادة المحاولة" : "Retry"}</button>}
        </div>}
      </div>
    </div>
  );
}
