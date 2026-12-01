export function isAwaedPreview() {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return site === "https://awaed-real-estate-luxury-preview.realdanger073.workers.dev"
    || (process.env.NODE_ENV === "development" && process.env.AWAED_LOCAL_CAD_PREVIEW === "1"
      && site === "http://127.0.0.1:3100");
}
