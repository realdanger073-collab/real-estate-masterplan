import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
const source=await readFile(new URL("../../lib/rega-complaints.ts",import.meta.url),"utf8");
const m=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(source)).toString("base64"));
test("complaint credentials are private, random and verifiable",()=>{
 const a=m.createComplaintCredentials(),b=m.createComplaintCredentials();
 assert.ok(m.validComplaintReference(a.reference));assert.ok(m.validComplaintToken(a.token));
 assert.notEqual(a.reference,b.reference);assert.notEqual(a.token,b.token);
 assert.equal(m.hashComplaintToken(a.token),a.token_hash);assert.notEqual(a.token_hash,a.token);
});
test("complaints only enabled for exact isolated Preview pair",()=>{
 assert.equal(m.complaintEnvironmentAllowed("https://awaed-real-estate-preview.realdanger073.workers.dev","https://kjajmbhuntdouhockaao.supabase.co"),true);
 for(const pair of [["https://awaedreal.sa","https://vactyvjgpemngcjnzadr.supabase.co"],["https://awaed-real-estate-preview.realdanger073.workers.dev","https://vactyvjgpemngcjnzadr.supabase.co"],[undefined,undefined]])assert.equal(m.complaintEnvironmentAllowed(...pair),false);
});
