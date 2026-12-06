// Keep PostgREST filter syntax separate from untrusted search input.
export const ADMIN_PAGE_SIZE = 20;
export function adminPage(value?: string) {
  const n = typeof value === "string" ? Number(value) : 1;
  return Number.isSafeInteger(n) && n > 0 ? Math.min(n, 100000) : 1;
}
export function adminSearch(value?: string) {
  return (typeof value === "string" ? value : "").normalize("NFC").replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,120);
}
export function adminSearchFilter(value: string, ...columns: string[]) {
  // PostgREST rewrites asterisks in ILIKE patterns. Use a literal, unanchored regex.
  const pattern = JSON.stringify(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return columns.map((column) => column + ".imatch." + pattern).join(",");
}
export function adminPageLink(path: string, page: number, filters: Record<string,string|undefined>) {
  const q = new URLSearchParams();
  for (const [key,value] of Object.entries(filters)) if (typeof value === "string" && value) q.set(key,value);
  q.set("page",String(page));
  return path + "?" + q.toString();
}
