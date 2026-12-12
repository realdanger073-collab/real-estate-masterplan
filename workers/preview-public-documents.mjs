const previewOrigin = "https://awaed-real-estate-preview.realdanger073.workers.dev";
const homePaths = new Set(["/ar", "/en"]);
const publicDocumentPaths = new Set([
  ...homePaths,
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
const homeInspectionBytes = 256 * 1024;
const conditionalProject = /al-bashayer|albashayer|البشائر|البشاير/i;

async function cacheableHomeBody(response) {
  if (!response.body) return null;
  if (response.headers.has("content-encoding")) {
    void response.body.cancel().catch(() => {});
    return null;
  }
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > homeInspectionBytes) {
      void reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }

  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return conditionalProject.test(new TextDecoder().decode(body)) ? null : body;
}

async function storePublicDocument(cache, key, response, home) {
  const body = home ? await cacheableHomeBody(response) : response.body;
  if (!body) return;
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "public, max-age=" + publicTtlSeconds);
  await cache.put(key, new Response(body, { headers }));
}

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

  // A home snapshot may only omit the conditional project. An old cache entry
  // cannot reveal Al Bashayer after an administrator hides it.
  const home = homePaths.has(new URL(request.url).pathname);
  context.waitUntil(storePublicDocument(cache, key, response.clone(), home).catch(() => {}));
  return clientResponse(response, "MISS");
}
