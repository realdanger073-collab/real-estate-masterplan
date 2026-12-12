const previewOrigin = "https://awaed-real-estate-preview.realdanger073.workers.dev";
const publicDocumentPaths = new Set([
  "/doha_pdf",
  ...["ar", "en"].flatMap(locale => [
    "advertisers",
    "legal/intellectual-property",
    "legal/privacy",
    "legal/terms",
  ].map(path => "/" + locale + "/" + path)),
]);
const requestVariantHeaders = [
  "authorization", "cookie", "range", "rsc", "next-action",
  "next-router-state-tree", "next-router-prefetch", "next-router-segment-prefetch", "next-url",
  "if-match", "if-none-match", "if-modified-since", "if-unmodified-since",
];
const publicTtlSeconds = 45;

function publicDocumentKey(request, version) {
  if (request.method !== "GET" || !version) return null;
  const url = new URL(request.url);
  if (url.origin !== previewOrigin || url.search || !publicDocumentPaths.has(url.pathname)) return null;
  if (!request.headers.get("accept")?.includes("text/html")) return null;
  if (requestVariantHeaders.some(header => request.headers.has(header))) return null;
  if (/(?:no-cache|no-store|max-age\s*=\s*0)\b/i.test(request.headers.get("cache-control") ?? "")) return null;
  url.pathname = "/__awaed_preview_cache/" + encodeURIComponent(version) + url.pathname;
  return new Request(url);
}

function clientResponse(response, state) {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "private, no-store");
  headers.set("X-Awaed-Preview-Cache", state);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export async function servePreviewPublicDocument(request, version, cache, context, render) {
  const key = publicDocumentKey(request, version);
  if (!key || !cache) return render();

  let cached;
  try {
    cached = await cache.match(key);
  } catch {
    return render();
  }
  if (cached) return clientResponse(cached, "HIT");

  const response = await render();
  if (response.status !== 200 ||
      response.headers.has("set-cookie") ||
      !response.headers.get("content-type")?.startsWith("text/html") ||
      !/\bnoindex\b/i.test(response.headers.get("x-robots-tag") ?? "") ||
      response.headers.get("vary")?.includes("*")) return response;

  const copy = response.clone();
  const headers = new Headers(copy.headers);
  headers.set("Cache-Control", "public, max-age=" + publicTtlSeconds);
  context.waitUntil(cache.put(key, new Response(copy.body, { headers })).catch(() => {}));
  return clientResponse(response, "MISS");
}
