import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
const source = await readFile(new URL("../../lib/inquiry-feedback.ts", import.meta.url), "utf8");
const { inquiryFailureMessage: feedback } = await import("data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(source)).toString("base64"));
test("throttled inquiry reports retry time without blaming valid contact fields", () => {
  assert.match(feedback("rate-limited", true, 301), /6 دقيقة/);
  assert.match(feedback("rate-limited", false, 1), /1 minute/);
  assert.match(feedback("rate-limited", true, 999999), /60 دقيقة/);
  assert.doesNotMatch(feedback("rate-limited", true, 301), /الاسم|الجوال/);
});
test("inquiry failure messages distinguish service, timing, and plot verification", () => {
  assert.match(feedback("temporarily-unavailable", true), /مؤقتًا/);
  assert.match(feedback("form-timing", false), /reopen/);
  assert.match(feedback("plot-unavailable", true), /القطعة/);
});
