import test from "node:test";
import assert from "node:assert/strict";
import { requireProjectId, scopedPlotKey, assertProjectScope } from "../../lib/project-scope/index.ts";

const a = "11111111-1111-4111-8111-111111111111";
const b = "22222222-2222-4222-8222-222222222222";

test("identical plot numbers in separate projects have distinct keys", () => {
  assert.notEqual(scopedPlotKey(a, "1", "1"), scopedPlotKey(b, "1", "1"));
});
test("project scope mismatch fails closed", () => {
  assert.throws(() => assertProjectScope(a,b));
  assert.doesNotThrow(() => assertProjectScope(a,a));
});
test("missing and invalid identifiers are rejected", () => {
  for (const value of [null, undefined, "", "all", "invalid"]) {
    assert.throws(() => requireProjectId(value));
  }
  assert.throws(() => scopedPlotKey(a,"","1"));
});
