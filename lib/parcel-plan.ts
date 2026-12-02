export const DOHA_PROJECT = "doha-hills";
export const DOHA_REFERENCE = { lat: 21.836464935573762, lng: 39.137339883581866 };
export const parcelStatuses = {
  available: { ar: "متاحة", en: "Available", color: "#398A64" },
  reserved: { ar: "محجوزة", en: "Reserved", color: "#E9B914" },
  sold: { ar: "مباعة", en: "Sold", color: "#B5363B" },
  not_offered: { ar: "غير مطروحة", en: "Not offered", color: "#657586" },
};
export type ParcelStatus = keyof typeof parcelStatuses;
export type Position = [number, number];
export type ParcelGeometry = { type: "Polygon"; coordinates: Position[][] } | { type: "MultiPolygon"; coordinates: Position[][][] };
export type ParcelMetadata = {
  project_name_ar?: string; project_name_en?: string;
  land_use?: string; frontage?: string; dimensions?: string; boundaries?: string; street_width_m?: number;
};
export type Parcel = {
  id: string; project_key: string; block_number: string; plot_number: string; area_m2: number;
  price: number | null; status: ParcelStatus; title: string | null; description: string | null;
  cover_image_url: string | null; gallery_images: string[] | null;
  geometry: ParcelGeometry | null; metadata: ParcelMetadata;
};

export function isProjectKey(value: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 64;
}
export function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

export function projectName(parcel: Pick<Parcel, "project_key" | "metadata">, locale: "ar" | "en") {
  if (parcel.project_key === DOHA_PROJECT) return locale === "ar" ? "الدوحة هيلز" : "Doha Hills";
  return (locale === "ar" ? parcel.metadata.project_name_ar : parcel.metadata.project_name_en)
    || parcel.metadata.project_name_ar || parcel.metadata.project_name_en || parcel.project_key;
}

export function readMetadata(input: unknown): ParcelMetadata {
  const source = object(input);
  if (!source) return {};
  const result: ParcelMetadata = {};
  for (const key of ["project_name_ar", "project_name_en", "land_use", "frontage", "dimensions", "boundaries"] as const) {
    const value = source[key];
    if (typeof value === "string" && value.trim()) result[key] = value.trim().slice(0, 500);
  }
  if (typeof source.street_width_m === "number" && Number.isFinite(source.street_width_m) && source.street_width_m > 0) {
    result.street_width_m = source.street_width_m;
  }
  return result;
}

export function readApprovedShape(input: unknown) {
  const feature = object(input);
  const properties = object(feature?.properties);
  const geometry = object(feature?.geometry);
  if (feature?.type !== "Feature" || properties?.verified_wgs84 !== true ||
      !geometry || !Array.isArray(geometry.coordinates) ||
      (geometry.type !== "Polygon" && geometry.type !== "MultiPolygon")) {
    return { geometry: null, metadata: {} };
  }
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  if (!polygons.length || !polygons.every(polygon => Array.isArray(polygon) && polygon.length > 0 &&
    polygon.every(ring => Array.isArray(ring) && ring.length >= 4 && ring.every(point =>
      Array.isArray(point) && point.length === 2 && typeof point[0] === "number" && typeof point[1] === "number" &&
      Number.isFinite(point[0]) && Number.isFinite(point[1]) && Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90)))) {
    return { geometry: null, metadata: {} };
  }
  return { geometry: geometry as ParcelGeometry, metadata: readMetadata(properties) };
}

export function parcelSalesLink(whatsapp: unknown, parcel: Parcel, locale: "ar" | "en", link: string) {
  if (typeof whatsapp !== "string" || !/^\+?[0-9 ().-]+$/.test(whatsapp.trim())) return null;
  const phone = whatsapp.replace(/[^0-9]/g, "");
  if (!/^[1-9][0-9]{7,14}$/.test(phone)) return null;
  const ar = locale === "ar";
  const project = projectName(parcel, locale);
  const lines = ar
    ? [`السلام عليكم، أرغب بالاستفسار عن قطعة الأرض رقم ${parcel.plot_number}، بلك ${parcel.block_number}، في مشروع ${project} التابع لشركة عوايد العقارية.`]
    : [`Hello, I would like to inquire about plot ${parcel.plot_number}, block ${parcel.block_number}, in Awaed Real Estate’s ${project} project.`];
  lines.push("");
  if (parcel.area_m2 > 0) lines.push(ar ? `المساحة: ${parcel.area_m2} م²` : `Area: ${parcel.area_m2} m²`);
  if (parcel.price !== null) lines.push(ar ? `السعر: ${parcel.price} ر.س` : `Price: SAR ${parcel.price}`);
  lines.push(ar ? `رابط القطعة: ${link}` : `Plot link: ${link}`, "", ar ? "أرغب بمعرفة المزيد من التفاصيل." : "I would like to know more.");
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
}
