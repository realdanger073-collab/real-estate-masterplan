import assert from "node:assert/strict";
import test from "node:test";
import { servePreviewPublicDocument } from "../../workers/preview-public-documents.mjs";

const origin = "https://awaed-real-estate-preview.realdanger073.workers.dev";

function documentRequest(path, headers = {}, method = "GET") {
  return new Request(origin + path, { method, headers: { accept: "text/html", ...headers } });
}

function page(body, headers = {}, status = 200) {
  return new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex, nofollow", ...headers },
  });
}

function fixture() {
  const entries = new Map();
  const pending = [];
  return {
    entries,
    cache: {
      async match(key) { return entries.get(key.url)?.clone(); },
      async put(key, response) { entries.set(key.url, response); },
    },
    context: { waitUntil(promise) { pending.push(promise); } },
    async flush() { await Promise.all(pending.splice(0)); },
  };
}

test("public HTML uses the Preview release cache and stays private to the client", async () => {
  const { cache, context, flush } = fixture();
  const request = documentRequest("/doha_pdf");
  const render = async () => page("campaign", { "content-security-policy": "object-src 'none'" });
  const first = await servePreviewPublicDocument(request, "release-1", cache, context, render);
  assert.equal(first.headers.get("x-awaed-preview-cache"), "MISS");
  await flush();
  const second = await servePreviewPublicDocument(request, "release-1", cache, context, () => assert.fail("rerender"));
  assert.equal(second.headers.get("x-awaed-preview-cache"), "HIT");
  assert.equal(second.headers.get("cache-control"), "private, no-store");
  assert.equal(second.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.equal(second.headers.get("content-security-policy"), "object-src 'none'");
  assert.equal(await second.text(), "campaign");

  const next = await servePreviewPublicDocument(request, "release-2", cache, context, render);
  assert.equal(next.headers.get("x-awaed-preview-cache"), "MISS");
  await flush();
});

test("campaign, private, dynamic and RSC requests bypass the public cache", async () => {
  const { cache, context, entries } = fixture();
  const requests = [
    documentRequest("/doha_pdf?utm_source=snapchat"),
    documentRequest("/ar/legal/terms", { rsc: "1" }),
    documentRequest("/ar/legal/terms", { cookie: "synthetic=1" }),
    documentRequest("/ar/legal/terms", { authorization: "synthetic" }),
    documentRequest("/ar/legal/terms", {}, "POST"),
    documentRequest("/ar/legal/terms", { "cache-control": "max-age=0" }),
    documentRequest("/admin/login"),
    documentRequest("/ar/regulator-review/workspace"),
    documentRequest("/ar/properties"),
    documentRequest("/ar/stations/al-bashayer"),
    documentRequest("/doha"),
    documentRequest("/api/qa/tracking"),
    new Request("https://awaedreal.sa/doha_pdf", { headers: { accept: "text/html" } }),
  ];
  for (const request of requests) {
    const response = await servePreviewPublicDocument(request, "release-1", cache, context, () => page("uncached"));
    assert.equal(response.headers.get("x-awaed-preview-cache"), null);
    assert.equal(await response.text(), "uncached");
  }
  assert.equal(entries.size, 0);
});

test("unindexing, cookie and error responses are never stored as public HTML", async () => {
  const { cache, context, entries, flush } = fixture();
  const request = documentRequest("/en/legal/privacy");
  for (const response of [
    page("private", { "set-cookie": "synthetic=1" }),
    page("not indexable proof missing", { "x-robots-tag": "" }),
    page("unavailable", {}, 503),
    page("not html", { "content-type": "text/x-component" }),
  ]) {
    const actual = await servePreviewPublicDocument(request, "release-1", cache, context, () => response);
    assert.equal(actual, response);
  }
  await flush();
  assert.equal(entries.size, 0);
});

test("a cache read failure still renders through the original Worker", async () => {
  const { context } = fixture();
  const cache = { async match() { throw new Error("synthetic cache unavailable"); } };
  const actual = await servePreviewPublicDocument(documentRequest("/ar/advertisers"), "release-1", cache, context, () => page("origin"));
  assert.equal(await actual.text(), "origin");
});

test("shared home snapshots cannot retain a conditional project across visibility changes", async () => {
  const { cache, context, flush, entries } = fixture();
  const request = documentRequest("/en");
  const render = async () => page('<a href="/en/stations/al-bashayer">Visible project</a>');
  const visible = await servePreviewPublicDocument(request, "release-1", cache, context, render);
  assert.match(await visible.text(), /al-bashayer/);
  await flush();
  assert.equal(entries.size, 0);

  const hidden = await servePreviewPublicDocument(request, "release-1", cache, context, () => page("Home without conditional listing"));
  assert.equal(await hidden.text(), "Home without conditional listing");
  await flush();
  const cached = await servePreviewPublicDocument(request, "release-1", cache, context, () => assert.fail("rerender"));
  assert.equal(cached.headers.get("x-awaed-preview-cache"), "HIT");
});

test("the home inspection is bounded and skips encoded payloads", async () => {
  const { cache, context, flush, entries } = fixture();
  const request = documentRequest("/ar");
  for (const rendered of [page("x".repeat(256 * 1024 + 1)), page("compressed", { "content-encoding": "br" })]) {
    const actual = await servePreviewPublicDocument(request, "release-1", cache, context, () => rendered);
    assert.equal(actual.status, 200);
    await actual.text();
    await flush();
    assert.equal(entries.size, 0);
  }
});
