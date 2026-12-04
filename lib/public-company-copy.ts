/** Preserve saved company records; omit superseded contracting wording in public copy. */
export function publicCompanyCopy(value: string | undefined) {
  return (value || "")
    .replace(/\s*و\s*(?:ال)?مقاولات(?:\s+العامة)?/gu, "")
    .replace(/\b(?:and\s+)?(?:general\s+)?contracting\b/giu, "")
    .replace(/(?:ال)?مقاولات(?:\s+العامة)?/gu, "")
    .replace(/\s+([.,،])/g, "$1")
    .trim();
}
