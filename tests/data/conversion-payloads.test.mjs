import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {stripTypeScriptTypes} from "node:module";
import {createHash} from "node:crypto";
const code=(await readFile(new URL("../../lib/conversion-payloads.ts",import.meta.url),"utf8")).replace('import "server-only";',"");
const {prepareConversionPayloads,normalizeConversionPhone}=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(code)).toString("base64"));
const now=1700000000000, id="11111111-1111-4111-8111-111111111111";
const lead={eventId:id,phone:"٠٥٠ ٠٠٠ ٠٠١١",email:" SYNTHETIC@invalid.example ",createdAt:now-1000,sourceUrl:"https://awaed-real-estate-preview.realdanger073.workers.dev/doha?email=private",clickId:"SyntheticClick_123",source:"tiktok",kind:"public",persisted:true,contactSharingConsent:true};
const config={tiktokPixel:"SYNTHETICPIXEL1234",snapPixel:"22222222-2222-4222-8222-222222222222",snapEvent:"SIGN_UP"};
const hash=s=>createHash("sha256").update(s).digest("hex");
test("normalize Saudi E.164 and use separate Snap digits-only hashing",()=>{
 for(const raw of ["0500000011","+966500000011","966500000011","00966500000011","٠٥٠ ٠٠٠ ٠٠١١"])assert.equal(normalizeConversionPhone(raw),"+966500000011");
 assert.equal(normalizeConversionPhone("12345678"),null);
 const p=prepareConversionPayloads(lead,config,now);
 assert.equal(p.tiktok.data[0].user.phone,hash("+966500000011"));
 assert.equal(p.snapchat.data[0].user_data.ph,hash("966500000011"));
 assert.equal(p.tiktok.data[0].user.email,hash("synthetic@invalid.example"));
});
test("same event ID across vendors, no contact data or query strings and no cross-platform click ID",()=>{
 const p=prepareConversionPayloads(lead,config,now);
 assert.equal(p.tiktok.data[0].event_id,id);assert.equal(p.snapchat.data[0].event_id,id);assert.equal(p.ga4.event_id,id);
 assert.equal(p.tiktok.data[0].user.ttclid,"SyntheticClick_123");assert.equal(p.snapchat.data[0].user_data.sc_click_id,undefined);
 const serialized=JSON.stringify(p);
 assert.ok(!serialized.includes("@invalid.example"));assert.ok(!serialized.includes("+966500000011"));assert.ok(!serialized.includes("?email="));
 assert.equal(prepareConversionPayloads({...lead,source:"snapchat"},config,now).snapchat.data[0].user_data.sc_click_id,"SyntheticClick_123");
});
test("refusal, test/internal, stale event, wrong origin or invalid ID never produce a payload",()=>{
 for(const patch of [{contactSharingConsent:false},{persisted:false},{kind:"internal"},{kind:"test"},{createdAt:now-86400001},{sourceUrl:"https://example.com/doha"},{eventId:"bad"}])assert.equal(prepareConversionPayloads({...lead,...patch},config,now),null);
 assert.equal(prepareConversionPayloads(lead,{...config,snapEvent:"UNVERIFIED"},now),null);
});