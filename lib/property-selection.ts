export const propertyIdPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const favoriteStorageKey = "awaed:favorites:v1";
export const favoritesChanged = "awaed:favorites-changed";

export function propertyIds(value: unknown, limit = 200) {
  return Array.isArray(value)
    ? [...new Set(value.filter((id): id is string => typeof id === "string" && propertyIdPattern.test(id)).map((id) => id.toLowerCase()))].slice(0, limit)
    : [];
}

export function readFavorites() {
  try { return propertyIds(JSON.parse(localStorage.getItem(favoriteStorageKey) ?? "[]")); }
  catch { return []; }
}
