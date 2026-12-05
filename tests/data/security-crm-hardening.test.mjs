import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";

async function load(name) {
  const source = await readFile(new URL("../../lib/" + name + ".ts", import.meta.url), "utf8");
  const javascript = stripTypeScriptTypes(source);
  return import("data:text/javascript;base64," + Buffer.from(javascript).toString("base64"));
}
const { adminPage, adminSearch, containsFilter, adminPageLink } = await load("admin-pagination");
const { staffQuoteRatesAllowed, parseQuoteRate, quoteTotals } = await load("quote-rates");

test("page number and search are bounded, including repeated URL parameters", () => {
  assert.equal(adminPage("3"),3);
  assert.equal(adminPage("0"),1);
  assert.equal(adminPage("1.2"),1);
  assert.equal(adminPage(["2","3"]),1);
  assert.equal(adminPage("999999"),100000);
  assert.equal(adminSearch(["a","b"]),"");
  assert.equal(adminSearch("  وليد  "),"وليد");
  assert.equal(adminSearch("x".repeat(121)).length,120);
});
test("filter syntax quotes and escapes search content", () => {
  assert.equal(containsFilter("أحمد"),'"%أحمد%"');
  assert.equal(containsFilter('a"b'),'"%a\\"b%"');
  assert.equal(containsFilter("a,b"),'"%a,b%"');
  assert.equal(containsFilter("a%b"),'"%a\\\\%b%"');
  const link = new URL(adminPageLink("/admin/clients",2,{q:"أحمد & محمد"}),"https://example.test");
  assert.equal(link.searchParams.get("q"),"أحمد & محمد");
  assert.equal(link.searchParams.get("page"),"2");
});
test("staff quote caps are enforced server-side and fail closed when missing", () => {
  const caps={brokerage:2.5,vat:15,transfer:5};
  assert.equal(staffQuoteRatesAllowed(caps,caps),true);
  assert.equal(staffQuoteRatesAllowed({...caps,brokerage:2.51},caps),false);
  assert.equal(staffQuoteRatesAllowed({...caps,vat:-1},caps),false);
  assert.equal(staffQuoteRatesAllowed({...caps,transfer:0},{...caps,transfer:null}),false);
  assert.equal(parseQuoteRate("101"),null);
  assert.equal(parseQuoteRate("2.51"),2.51);
  assert.equal(quoteTotals([100000],caps).total,107875);
});
