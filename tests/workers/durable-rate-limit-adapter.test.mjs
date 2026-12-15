import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { consumeDurableRateLimit } from "../../lib/durable-rate-limit.ts";

const policy = { scope: "admin-login", windowSeconds: 900, maxRequests: 5 };
const key = "isolated-fixture-signing-key-at-least-32-characters";
const options = { address: "192.0.2.21", signingKey: key };
function fixture(response = { allowed: true, configured: true }) {
  const calls = [];
  const binding = { getByName(name) { return { async consume(windowSeconds, maxRequests) {
    calls.push({ name, windowSeconds, maxRequests });
    return response;
  } }; } };
  return { binding, calls };
}
test("durable adapter keeps exact limits and isolates scopes and clients without raw IP", async () => {
  const { binding, calls } = fixture();
  for (const [address, scope] of [[options.address, policy.scope], [options.address, "admin-recovery"], ["192.0.2.22", policy.scope]]) {
    assert.deepEqual(await consumeDurableRateLimit({ ...options, address, binding }, { ...policy, scope }), { allowed: true, configured: true });
  }
  assert.equal(new Set(calls.map(x => x.name)).size, 3);
  for (const x of calls) {
    assert.match(x.name, /^(admin-login|admin-recovery):[a-f0-9]{64}$/);
    assert.equal(x.windowSeconds, 900); assert.equal(x.maxRequests, 5);
  }
});
test("missing or failing dependencies and malformed RPC replies fail closed", async () => {
  const { binding, calls } = fixture();
  const blocked = { allowed: false, configured: false, retryAfterSeconds: 900 };
  assert.deepEqual(await consumeDurableRateLimit(options, policy), blocked);
  assert.deepEqual(await consumeDurableRateLimit({ ...options, signingKey: "", binding }, policy), blocked);
  assert.deepEqual(await consumeDurableRateLimit({ ...options, address: null, binding }, policy), { ...blocked, configured: true });
  assert.equal(calls.length, 0);
  assert.deepEqual(await consumeDurableRateLimit({ ...options, binding: { getByName() { throw Error("unavailable"); } } }, policy), blocked);
  for (const reply of [{ allowed: true, configured: false }, { allowed: false, configured: true, retryAfterSeconds: 0 }, { allowed: false, configured: true, retryAfterSeconds: 901 }, null]) {
    assert.deepEqual(await consumeDurableRateLimit({ ...options, binding: fixture(reply).binding }, policy), blocked);
  }
  assert.deepEqual(await consumeDurableRateLimit({ ...options, binding: fixture({ allowed: false, configured: true, retryAfterSeconds: 14 }).binding }, policy), { allowed: false, configured: true, retryAfterSeconds: 14 });
});
test("production class is the tested preview limiter; deployment switch remains explicit", async () => {
  const config = JSON.parse(await readFile(new URL("../../wrangler.jsonc", import.meta.url), "utf8"));
  assert.equal(config.main, "production-worker.mjs");
  assert.deepEqual(config.durable_objects.bindings, [{ name: "RATE_LIMITER", class_name: "AwaedRateLimiter" }]);
  assert.deepEqual(config.migrations[0].new_sqlite_classes, ["AwaedRateLimiter"]);
  const source = await readFile(new URL("../../production-worker.mjs", import.meta.url), "utf8");
  assert.match(source, /PreviewRateLimiter as AwaedRateLimiter/);
  assert.equal(config.env.preview.vars.AWAED_RATE_LIMIT_BACKEND, "durable-object");
});
