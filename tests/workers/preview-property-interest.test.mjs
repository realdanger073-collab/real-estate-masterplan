import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, test } from "node:test";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";

const source = await readFile(new URL("../../workers/preview-property-interest.mjs", import.meta.url), "utf8");
const worker = new Miniflare(convertV4MiniflareOptions({
  compatibilityDate: "2026-11-28",
  modules: [
    { type: "ESModule", path: "test-worker.mjs", contents: `
      export { PreviewPropertyInterest } from "./preview-property-interest.mjs";
      export default { async fetch(request, env) {
        const counter = env.COUNTER.getByName(new URL(request.url).pathname);
        if (request.method === "GET") return Response.json(await counter.summary());
        const { id, event } = await request.json();
        try { await counter.record(id, event); return new Response(null, { status: 204 }); }
        catch { return new Response(null, { status: 400 }); }
      } };
    ` },
    { type: "ESModule", path: "preview-property-interest.mjs", contents: source },
  ],
  durableObjects: { COUNTER: { className: "PreviewPropertyInterest", useSQLite: true } },
}));
after(() => worker.dispose());

test("counts concurrent views and clicks without event identities and isolates counters", async () => {
  const id = "ccddd250-e2f7-46b1-87dd-8ac31b26df01";
  const base = "http://localhost/preview";
  const send = (event, value = id) => worker.dispatchFetch(base, { method: "POST", body: JSON.stringify({ id: value, event }) });
  const results = await Promise.all([send("view"), send("view"), send("whatsapp"), send("email"), send("view", "invalid")]);
  assert.deepEqual(results.map((result) => result.status), [204, 204, 204, 400, 400]);
  assert.deepEqual(await (await worker.dispatchFetch(base)).json(), [{ plot_id: id, views: 2, clicks: 1 }]);
  assert.deepEqual(await (await worker.dispatchFetch("http://localhost/other")).json(), []);
});
