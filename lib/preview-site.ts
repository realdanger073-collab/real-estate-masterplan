export function isAwaedPreview() {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return site === "https://awaed-real-estate-preview.realdanger073.workers.dev"
    || (process.env.NODE_ENV === "development" && process.env.AWAED_LOCAL_CAD_PREVIEW === "1"
      && site === "http://127.0.0.1:13100");
}

// Only the approved public drawings are released; private review/admin tools remain Preview-only.
export function isAwaedPublicPlanEnabled() {
  return isAwaedPreview() || (process.env.NEXT_PUBLIC_SITE_URL?.trim() === "https://awaedreal.sa"
    && process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() === "https://vactyvjgpemngcjnzadr.supabase.co");
}
