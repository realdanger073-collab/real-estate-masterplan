import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
test("final candidate preview requires explicit approval, SHA and successful browser matrix",()=>{
 const w=read(".github/workflows/deploy-cloudflare.yml");
 const candidate="github.ref == "+String.fromCharCode(39)+"refs/heads/integration/awaed-production-candidate-20261213"+String.fromCharCode(39);
 assert.equal(w.split(candidate).length-1,2);
 assert.match(w,/needs: check-browser/);
 assert.match(w,/test "\$APPROVED_SHA" = "\$GITHUB_SHA"/);
 assert.equal(w.split("inputs.confirm_preview_deployment == true").length-1,2);
 assert.match(w,/environment: cloudflare-preview/);
 assert.match(w,/wrangler deploy --config wrangler.jsonc --env preview/);
 assert.ok(!w.includes("vactyvjgpemngcjnzadr"));
 assert.ok(w.includes("kjajmbhuntdouhockaao"));
});
test("SCBC ownership proof matches the previously approved public TXT and metadata",()=>{
 const layout=read("app/layout.tsx");
 const match=layout.match(/"domain-verification": "([a-f0-9]{64})"/);
 assert.ok(match);
 const proof=read("public/"+match[1]+".txt").trim();
 assert.ok(proof===match[1]||proof==="domain-verification="+match[1]);
});
