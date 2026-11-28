const fallbackSiteUrl = "https://real-estate-masterplan-cdn8.vercel.app";

/**
 * Set NEXT_PUBLIC_SITE_URL to the verified production origin (scheme + hostname,
 * without a trailing slash) before deploying to a custom domain.
 */
export function getSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const candidate = configured || fallbackSiteUrl;
  const url = new URL(candidate);
  if (url.protocol !== "https:" && process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTPS in production.");
  }
  return url.origin;
}
