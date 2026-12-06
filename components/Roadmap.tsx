"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapInstance, StyleSpecification } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { parcelStatuses, type Parcel, type Position } from "@/lib/parcel-plan";

const style = "https://tiles.openfreemap.org/styles/liberty";
const fallbackStyle: StyleSpecification = {
  version: 8, sources: {},
  layers: [{ id: "awaed-background", type: "background", paint: { "background-color": "#EDF2F5" } }],
};
const parcelSource = "awaed-parcels";
const fillLayer = "awaed-parcel-fill";
type ImageOverlay = { url: string; coordinates: [Position, Position, Position, Position] };
export type PreviewImagery = { plan: ImageOverlay; satellite: ImageOverlay & { date: string } };
type ReferencePoint = { id: number; lng: number; lat: number };
export type ProjectMarker = { key: string; name: string; position: Position; href: string };
const noReference: ReferencePoint[] = [];
const noProjects: ProjectMarker[] = [];

export function Roadmap({ locale, parcels, projectParcels, onSelect, reference = noReference, imagery, projects = noProjects, selectedProject, overview = false }: {
  locale: "ar" | "en";
  parcels: Parcel[];
  projectParcels: Parcel[];
  onSelect?: (parcel: Parcel) => void;
  reference?: ReferencePoint[];
  imagery?: PreviewImagery;
  projects?: ProjectMarker[];
  selectedProject?: string;
  overview?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapInstance | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const ar = locale === "ar";
  const [satellite, setSatellite] = useState(true);
  const [showPlan, setShowPlan] = useState(true);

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
        if (imagery) {
          for (const [id, image] of Object.entries({ "awaed-satellite": imagery.satellite, "awaed-plan-image": imagery.plan })) {
            current.addSource(id, { type: "image", url: image.url, coordinates: image.coordinates });
            current.addLayer({ id, type: "raster", source: id, paint: {
              "raster-opacity": id === "awaed-plan-image" ? 0.72 : 1,
              "raster-fade-duration": 0,
            } });
          }
        }
        current.addSource(parcelSource, { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        current.addLayer({
          id: fillLayer, source: parcelSource, type: "fill",
          paint: { "fill-color": ["get", "color"], "fill-opacity": 0.57 },
        });
        current.addLayer({
          id: "awaed-parcel-outline", source: parcelSource, type: "line",
          paint: { "line-color": "#042A46", "line-width": 1.5 },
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
  }, [ar, attempt, imagery]);

  useEffect(() => {
    if (!map || !overview) return;
    let disposed = false;
    let markers: import("maplibre-gl").Marker[] = [];
    import("maplibre-gl").then(({ Marker }) => {
      if (disposed) return;
      markers = projects.filter(project => !(project.key === selectedProject && projectParcels.length)).map(project => {
        const link = document.createElement("a");
        link.href = project.href;
        link.textContent = project.name;
        // Keep link semantics and the project name when MapLibre adds marker defaults.
        link.setAttribute("role", "link");
        link.setAttribute("aria-label", project.name);
        link.className = "inline-flex min-h-11 items-center rounded-full border border-[#042A46] bg-[#F7CE1C] px-3 py-2 text-sm font-bold text-[#042A46] shadow";
        if (project.key === selectedProject) link.setAttribute("aria-current", "true");
        return new Marker({ element: link }).setLngLat(project.position).addTo(map);
      });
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
        properties: { parcelId: parcel.id, number: parcel.plot_number, color: parcelStatuses[parcel.status]?.color ?? parcelStatuses.not_offered.color },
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
  }, [map, parcels, onSelect]);

  useEffect(() => {
    if (!map || !imagery) return;
    map.setLayoutProperty("awaed-satellite", "visibility", satellite ? "visible" : "none");
    map.setLayoutProperty("awaed-plan-image", "visibility", showPlan ? "visible" : "none");
  }, [map, imagery, satellite, showPlan]);

  return (
    <div className="bg-[#F6F8FA]">
      {imagery && <div className="flex flex-wrap gap-2 border-b border-stone p-3 text-sm">
        <button type="button" aria-pressed={!satellite} onClick={() => setSatellite(false)} className="rounded-lg border px-3 py-1.5 aria-pressed:bg-[#042A46] aria-pressed:text-white">
          {ar ? "الطرق" : "Roads"}
        </button>
        <button type="button" aria-pressed={satellite} onClick={() => setSatellite(true)} className="rounded-lg border px-3 py-1.5 aria-pressed:bg-[#042A46] aria-pressed:text-white">
          {ar ? "الأقمار الصناعية" : "Satellite"}
        </button>
        <button type="button" aria-pressed={showPlan} onClick={() => setShowPlan(value => !value)} className="rounded-lg border px-3 py-1.5 aria-pressed:bg-[#042A46] aria-pressed:text-white">
          {ar ? "صورة المخطط" : "Plan image"}
        </button>
        {showPlan && <p className="basis-full text-ink-soft">{ar ? "موضع صورة المخطط تقريبي." : "The plan image is approximately aligned."}</p>}
      </div>}
      <div className="relative" dir="ltr">
        <div ref={host} role="region" aria-label={overview ? (ar ? "خريطة مشاريع عوايد" : "Awaed projects map") : (ar ? "خريطة طرق المشروع" : "Project road map")} className="h-[26rem] md:h-[34rem]" />
        {(!map || error) && <div dir={ar ? "rtl" : "ltr"} className="absolute start-3 top-3 max-w-[75%] rounded-lg bg-white px-3 py-2 text-sm text-ink shadow">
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
      {imagery && satellite && <p className="px-3 py-2 text-xs text-ink-soft" dir="ltr">Contains modified Copernicus Sentinel data {imagery.satellite.date.slice(0, 4)} · <time dateTime={imagery.satellite.date}>{imagery.satellite.date}</time></p>}
    </div>
  );
}
