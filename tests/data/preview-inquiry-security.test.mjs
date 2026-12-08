import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
const src = await readFile(new URL("../../lib/inquiry-write-policy.ts", import.meta.url), "utf8");
const { inquiryWriterMode: mode } = await import("data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(src)).toString("base64"));
const preview = "https://awaed-real-estate-preview.realdanger073.workers.dev";
const db = "https://kjajmbhuntdouhockaao.supabase.co";
test("hosted preview requires isolated database and never falls back", () => {
  assert.equal(mode(preview, db, "production", undefined), "private");
  for (const url of [undefined, "https://example.supabase.co", db + "/evil", "http://127.0.0.1:13912"]) assert.equal(mode(preview, url, "production", "1"), "blocked");
});
test("local fixture private writer cannot be enabled on other origins", () => {
  assert.equal(mode("http://127.0.0.1:13100", "http://127.0.0.1:13912", "development", "1"), "private");
  assert.equal(mode("http://127.0.0.1:13100", db, "development", "1"), "blocked");
  assert.equal(mode("https://awaedreal.sa", db, "production", "1"), "blocked");
  assert.equal(mode("https://awaedreal.sa", "https://vactyvjgpemngcjnzadr.supabase.co", "production", undefined), "private");
});
test("private inquiry write occurs after rate limiter and validation", async () => {
  const action = await readFile(new URL("../../app/actions/inquiries.ts", import.meta.url), "utf8");
  const rate = action.indexOf("if (!rateLimit.allowed)");
  const writer = action.indexOf('mode === "private" ? salesService()');
  const insert = action.indexOf('.from("inquiries").insert(');
  assert.ok(rate >= 0 && rate < writer && writer < insert);
  assert.match(action, /mode === "blocked"/);
  assert.match(action, /!rateLimit.configured/);
});
test("indexing gate is shared by headers, root, locale layout and robots", async () => {
  for (const path of ["next.config.ts", "app/layout.tsx", "app/[locale]/layout.tsx", "app/robots.ts"]) {
    const content = await readFile(new URL("../../"+path, import.meta.url), "utf8");
    assert.match(content, /isIndexingEnabled\(process\.env\.NEXT_PUBLIC_SITE_URL, process\.env\.AWAED_INDEXING_ENABLED\)/, path);
  }
});
