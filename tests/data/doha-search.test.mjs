import assert from "node:assert/strict";
import { test } from "node:test";
import { parseDohaSearch } from "../../lib/doha-search/index.ts";
import { dohaDraftId, dohaReferenceNumber } from "../../lib/doha-draft-id/index.ts";

test("understands bilingual search and does not invent availability criteria", () => {
  assert.deepEqual(parseDohaSearch("أبغى أرض بحدود مليونين"), { unsupported: false, budget: 2000000 });
  assert.deepEqual(parseDohaSearch("أرض بين ٦٠٠ و۸۰۰ متر"), { unsupported: false, minArea: 600, maxArea: 800 });
  assert.deepEqual(parseDohaSearch("سعر المتر أقل من 3000 ريال"), { unsupported: false, rateBelow: 3000 });
  assert.deepEqual(parseDohaSearch("قطعة رقم ٢٥"), { unsupported: false, plot: 25 });
  assert.deepEqual(parseDohaSearch("cheapest available land"), { unsupported: false, sort: "cheapest", available: true });
  assert.equal(parseDohaSearch("قطعة ٢٥ على شارعين").unsupported, true);
  assert.equal(parseDohaSearch("land between 800 and 600 sqm").unsupported, true);
});

test("analytics draft IDs are limited to the 71 reference records", () => {
  assert.equal(dohaReferenceNumber(dohaDraftId(1)), 1);
  assert.equal(dohaReferenceNumber(dohaDraftId(71)), 71);
  assert.equal(dohaReferenceNumber(dohaDraftId(72)), null);
  assert.equal(dohaReferenceNumber("anything"), null);
});
