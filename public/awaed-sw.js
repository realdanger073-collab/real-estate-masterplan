const offlineCache = "awaed-offline-v1";
const offlinePage = "/awaed-offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(offlineCache).then((cache) => cache.add(offlinePage)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys
    .filter((key) => key.startsWith("awaed-offline-") && key !== offlineCache)
    .map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || event.request.mode !== "navigate" ||
      url.origin !== self.location.origin || !/^\/(ar|en)(?:\/|$)/.test(url.pathname)) return;
  event.respondWith(fetch(event.request).catch(async () => {
    return (await caches.match(offlinePage)) ?? new Response("Offline", { status: 503 });
  }));
});
