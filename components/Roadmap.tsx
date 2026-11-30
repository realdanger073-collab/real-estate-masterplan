"use client";

import { useEffect, useRef, useState } from "react";
import { parcelStatuses, type Parcel, type Position } from "@/lib/parcel-plan";

let mapsPromise: Promise<void> | undefined;

function loadMaps(key: string, locale: "ar" | "en") {
  if (window.google?.maps?.Map) return Promise.resolve();
  mapsPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    const url = new URL("https://maps.googleapis.com/maps/api/js");
    url.search = new URLSearchParams({ key, language: locale, region: "SA", v: "quarterly" }).toString();
    script.src = url.toString();
    script.async = true;
    script.referrerPolicy = "strict-origin";
    script.onload = () => window.google?.maps?.Map ? resolve() : reject(new Error("Maps unavailable"));
    script.onerror = () => reject(new Error("Maps unavailable"));
    document.head.appendChild(script);
  });
  return mapsPromise;
}

const point = ([lng, lat]: Position) => ({ lat, lng });

export function Roadmap({ apiKey, locale, parcels, projectParcels, onSelect }: {
  apiKey: string; locale: "ar" | "en"; parcels: Parcel[]; projectParcels: Parcel[]; onSelect: (parcel: Parcel) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const ar = locale === "ar";

  useEffect(() => {
    let active = true;
    loadMaps(apiKey, locale).then(() => {
      if (!active || !host.current) return;
      map.current = new google.maps.Map(host.current, {
        mapTypeId: "roadmap", mapTypeControl: false, streetViewControl: false,
        fullscreenControl: true, zoomControl: true, keyboardShortcuts: true,
        gestureHandling: "cooperative", minZoom: 3, maxZoom: 21,
      });
      setReady(true);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [apiKey, locale]);

  useEffect(() => {
    const current = map.current;
    if (!ready || !current) return;
    const bounds = new google.maps.LatLngBounds();
    for (const parcel of projectParcels) {
      const shape = parcel.geometry;
      const polygons = shape?.type === "Polygon" ? [shape.coordinates] : shape?.coordinates ?? [];
      for (const polygon of polygons) for (const coordinate of polygon[0]) bounds.extend(point(coordinate));
    }
    if (!bounds.isEmpty()) current.fitBounds(bounds, 40);
  }, [ready, projectParcels]);

  useEffect(() => {
    const current = map.current;
    if (!ready || !current) return;
    const layer = new google.maps.Data({ map: current });
    const labels: google.maps.Marker[] = [];
    const byId = new Map(parcels.map(parcel => [parcel.id, parcel]));
    for (const parcel of parcels) {
      if (!parcel.geometry) continue;
      const geometry = parcel.geometry;
      layer.addGeoJson({ type: "Feature", id: parcel.id, geometry, properties: {} });
      const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
      const ring = polygons[0]?.[0];
      if (ring?.length && labels.length < 300) {
        const localBounds = new google.maps.LatLngBounds();
        ring.forEach(coordinate => localBounds.extend(point(coordinate)));
        const label = new google.maps.Marker({
          position: localBounds.getCenter(), map: current, clickable: false,
          label: { text: parcel.plot_number, color: "#042A46", fontSize: "12px", fontWeight: "bold" },
          icon: { path: google.maps.SymbolPath.CIRCLE, scale: 0 },
        });
        labels.push(label);
      }
    }
    layer.setStyle(feature => {
      const status = byId.get(String(feature.getId()))?.status;
      return {
        fillColor: status ? parcelStatuses[status]?.color : undefined, fillOpacity: 0.55,
        strokeColor: "#042A46", strokeWeight: 1.5, clickable: true,
      };
    });
    const click = layer.addListener("click", (event: google.maps.Data.MouseEvent) => {
      const parcel = byId.get(String(event.feature.getId()));
      if (parcel) onSelect(parcel);
    });
    const toggleLabels = () => labels.forEach(label => label.setVisible((current.getZoom() ?? 0) >= 16));
    const zoom = current.addListener("zoom_changed", toggleLabels);
    toggleLabels();
    return () => { click.remove(); zoom.remove(); labels.forEach(label => label.setMap(null)); layer.setMap(null); };
  }, [ready, parcels, onSelect]);

  return (
    <div className="relative">
      {!ready && <p role={failed ? "alert" : "status"} className="absolute inset-x-0 top-6 z-10 px-4 text-center text-sm text-ink-soft">{failed ? (ar ? "تعذر تحميل خريطة Google." : "Google Maps could not load.") : (ar ? "جارٍ تحميل الخريطة…" : "Loading the map…")}</p>}
      <div ref={host} role="region" aria-label={ar ? "خريطة طرق المشروع" : "Project road map"} className="h-[26rem] bg-stone md:h-[34rem]" />
    </div>
  );
}
