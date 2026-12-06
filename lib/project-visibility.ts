/** Al Bashayer is hidden until explicitly enabled in the project catalog. */
export const bashayerKey = "al-bashayer";
export const isBashayer = (key: string | null | undefined) => key === bashayerKey || key === "albashayer";
export function bashayerVisibility(raw: unknown): boolean {
  return !!raw && typeof raw === "object" && "published" in raw && raw.published === true
    && "portfolio_visible" in raw && raw.portfolio_visible === true;
}
