import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { setTimeout } from "node:timers/promises";
import { after, test } from "node:test";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";

const limiterSource = await readFile(new URL("../../workers/preview-rate-limiter.mjs", import.meta.url), "utf8");
const worker = new Miniflare(convertV4MiniflareOptions({
  compatibilityDate: "2026-11-28",
  modules: [
    {
      type: "ESModule",
      path: "test-worker.mjs",
      contents: `
        export { PreviewRateLimiter } from "./preview-rate-limiter.mjs";
        export default {
          async fetch(request, env) {
            const { name, windowSeconds, maxRequests } = await request.json();
            return Response.json(await env.LIMITER.getByName(name).consume(windowSeconds, maxRequests));
          },
        };
      `,
    },
    { type: "ESModule", path: "preview-rate-limiter.mjs", contents: limiterSource },
  ],
  durableObjects: { LIMITER: { className: "PreviewRateLimiter", useSQLite: true } },
}));

after(() => worker.dispose());

async function consume(name, windowSeconds, maxRequests = 5) {
  const response = await worker.dispatchFetch("http://localhost/", {
    method: "POST",
    body: JSON.stringify({ name, windowSeconds, maxRequests }),
  });
  assert.equal(response.status, 200, await response.clone().text());
  return response.json();
}

test("allows at most five concurrent submissions and isolates scopes and clients", async () => {
  const attempts = await Promise.all(
    Array.from({ length: 10 }, () => consume("inquiry:client-one", 3600)),
  );
  assert.equal(attempts.filter((result) => result.allowed).length, 5);
  for (const result of attempts.filter((result) => !result.allowed)) {
    assert(result.configured);
    assert(result.retryAfterSeconds > 0 && result.retryAfterSeconds <= 3600);
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    assert((await consume("admin-login:client-one", 900)).allowed);
  }
  const login = await consume("admin-login:client-one", 900);
  assert.equal(login.allowed, false);
  assert(login.retryAfterSeconds > 0 && login.retryAfterSeconds <= 900);
  assert((await consume("inquiry:client-two", 3600)).allowed);
});

test("a denied attempt does not extend a window and capacity returns after expiry", async () => {
  assert((await consume("short-window", 1, 1)).allowed);
  assert.equal((await consume("short-window", 1, 1)).allowed, false);
  await setTimeout(1100);
  assert((await consume("short-window", 1, 1)).allowed);
  assert.equal((await consume("short-window", 1, 1)).allowed, false);
});
