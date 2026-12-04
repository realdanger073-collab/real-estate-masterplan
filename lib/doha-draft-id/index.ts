const prefix = "da722001-0510-4000-8000-";
export function dohaDraftId(number: number) {
  return prefix + String(number).padStart(12, "0");
}
export function dohaReferenceNumber(id: string) {
  if (!id.startsWith(prefix)) return null;
  const number = Number(id.slice(prefix.length));
  return Number.isInteger(number) && number >= 1 && number <= 71 && dohaDraftId(number) === id ? number : null;
}
