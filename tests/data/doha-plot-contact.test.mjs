import { test } from "node:test";
import assert from "node:assert/strict";
import ts from "typescript";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
function load(path, imports = {}) {
  const code = ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const mod = { exports: {} };
  Function("require", "module", "exports", code)(name => imports[name] ?? require(name), mod, mod.exports);
  return mod.exports;
}
const sales = load("../../lib/sales-contacts.ts");
const { dohaBuildingSystem, dohaPlotWhatsApp } = load("../../lib/doha-plot-contact.ts", { "./sales-contacts": sales });
test("building system exactly matches all 71 approved plot numbers", () => {
  const six = [1, 27, 29, 31, 33, 35, 37, 55];
  for (let i = 1; i <= 71; i++) {
    assert.equal(dohaBuildingSystem(i, "ar"), six.includes(i) ? "٦ أدوار وملحق" : "٤ أدوار وملحق");
    assert.equal(dohaBuildingSystem(String(i), "en"), six.includes(i) ? "6 floors and an annex" : "4 floors and an annex");
  }
  assert.equal(dohaBuildingSystem(72, "ar"), null);
});
test("direct WhatsApp uses primary sales contact and only the plot inquiry", () => {
  for (let i = 1; i <= 71; i++) {
    const url = new URL(dohaPlotWhatsApp([i], "ar"));
    assert.equal(url.origin + url.pathname, "https://wa.me/966566874411");
    assert.deepEqual([...url.searchParams.keys()], ["text"]);
    assert.equal(url.searchParams.get("text"), `السلام عليكم، أرغب بالاستفسار عن القطعة رقم ${i} في مخطط الدوحة هيلز.`);
  }
  assert.equal(new URL(dohaPlotWhatsApp([1, 55], "ar")).searchParams.get("text"), "السلام عليكم، أرغب بالاستفسار عن القطع رقم 1، 55 في مخطط الدوحة هيلز.");
});
