import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";

async function load(path) {
  const code = await readFile(new URL("../../lib/" + path, import.meta.url), "utf8");
  return import("data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(code)).toString("base64"));
}

test("configured social links are shared only as HTTPS public profiles", async () => {
  const { companySocialLinks, companySocialUrl } = await load("company-social.ts");
  assert.deepEqual(companySocialLinks({}), []);
  assert.deepEqual(companySocialLinks({
    snapchat: "https://www.snapchat.com/add/awaed-fixture",
    tiktok: "https://www.tiktok.com/@awaed.fixture",
  }), [["Snapchat", "https://www.snapchat.com/add/awaed-fixture"], ["TikTok", "https://www.tiktok.com/@awaed.fixture"]]);
  for (const value of ["javascript:alert(1)", "https://www.tiktok.com.example.test/@fixture",
    "https://user@www.tiktok.com/@fixture", "https://www.tiktok.com/login"]) {
    assert.equal(companySocialUrl("tiktok", value), "");
  }
});

test("all sales numbers resolve to their Saudi WhatsApp targets", async () => {
  const { salesContacts, normalizeSalesPhone, salesWhatsAppUrl } = await load("sales-contacts.ts");
  for (const number of salesContacts) {
    const international = "966" + number.slice(1);
    assert.equal(new URL(salesWhatsAppUrl(number, "استفسار")).pathname, "/" + international);
    assert.equal(normalizeSalesPhone("00" + international), international);
  }
});

test("quote fees round independently in halalas and staff are bounded by configured rates", async () => {
  const { quoteTotals, staffQuoteRatesAllowed } = await load("quote-rates.ts");
  const rates = { brokerage: 2.5, vat: 15, transfer: 5 };
  assert.deepEqual(quoteTotals([123.45, 543.21], rates), {
    subtotal: 666.66, brokerage: 16.67, vat: 2.5, transfer: 33.33, total: 719.16,
  });
  assert.equal(staffQuoteRatesAllowed(rates, rates), true);
  assert.equal(staffQuoteRatesAllowed({ ...rates, brokerage: 3 }, rates), false);
  assert.equal(staffQuoteRatesAllowed(rates, { ...rates, transfer: null }), false);
});

test("approved customer estimate uses independent rates and no additional brokerage VAT", async()=>{
 const {approvedQuoteTotals,approvedQuoteRates}=await load("quote-rates.ts");
 assert.deepEqual(approvedQuoteRates,{brokerage:2.5,vat:0,transfer:5});
 assert.deepEqual(approvedQuoteTotals([1000000]),{subtotal:1000000,brokerage:25000,vat:0,transfer:50000,total:1075000});
 assert.deepEqual(approvedQuoteTotals([123.45,543.21]),{subtotal:666.66,brokerage:16.67,vat:0,transfer:33.33,total:716.66});
});
